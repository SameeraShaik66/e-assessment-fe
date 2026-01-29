import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectionStrategy, signal, computed, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule } from '@angular/forms';
import { QuestionApiService } from '../../../core/services/question-api.service';
import { Router } from '@angular/router';
import { AttemptStateService } from '../../services/attempt-state.service';
import { take } from 'rxjs/operators';
import { QuestionSubmissionService } from '../../../core/services/question-submission.service';
import { ValidationResponse } from '@private/models/validation-response.model';
import { SubmitResponse } from '@private/models/submit-response.model';
import { SubmissionResultService } from '../../../core/services/submission-result.service';
import { AttemptContext } from '@private/models/attempt-context.model';
import { DialogModule } from 'primeng/dialog';
import { CheckboxModule } from 'primeng/checkbox';


type Status = 'white' | 'red' | 'green' | 'yellow';
interface Question {
  id: number;
  text: string;
  code?: string;
  options: Option[];
  marks: number;
  type: string;
}


interface Option {
  id: number;
  text: string;
}


interface Section {
  id: number;
  title: string;
  position: number;
  totalQuestions: number;
  answered: number;
  notAnswered: number;
  questions?: Question[];
}


@Component({
  selector: 'app-attempt-assessment',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    RadioButtonModule,
    CheckboxModule,
    DialogModule
  ],
  templateUrl: './attempt-assessment.html',
  styleUrls: ['./attempt-assessment.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class AttemptAssessment implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('assessmentRoot', { static: true }) assessmentRoot!: ElementRef<HTMLDivElement>;
  @ViewChild('sidebarPaletteActions', { static: true }) sidebarPaletteActions!: ElementRef<HTMLDivElement>;
  @ViewChild('sectionsSidebar', { static: true }) sectionsSidebar!: ElementRef<HTMLDivElement>;
  @ViewChild('questionSection', { static: true }) questionSection!: ElementRef<HTMLDivElement>;
  @ViewChild('paletteGrid', { static: true }) paletteGrid!: ElementRef<HTMLDivElement>;
  @ViewChild('questionActions', { static: true }) questionActions!: ElementRef<HTMLDivElement>;

  isFullscreen = signal(false);
  questions = signal<Question[]>([]);
  totalQuestions = signal<number>(0);
  sections = signal<Section[]>([]);
  activeSectionId = signal<number | null>(null);
  showFinishNotice = signal(false);
  currentQuestionIndex = signal<number>(this.attemptState.getCurrentAttempt()?.currentQuestionIndex || 0);
  selectedOptionId = signal<number | null>(null);
  selectedEssayText = signal<string>('');
  userAnswers = signal<{ [questionId: number]: any }>({});
  answeredQuestions = signal<{ [key: number]: Status }>({});
  timerReady = signal(false);
  timeSeconds = signal<number>(0);
  timeLeft = signal<string>('00:00:00');
  isMaximized = signal(false);
  examTitle = signal('');
  isTimeUp = signal(false);
  isAutoSubmitting = signal(false);

  private examStartTime!: number;

  timeTakenDisplay = computed(() => {
    const attempt = this.attemptState.getCurrentAttempt();
    if (!attempt?.examDurationSeconds) return '00:00:00';

    const remaining = this.timeSeconds();
    const taken = Math.max(0, attempt.examDurationSeconds - remaining);
    return this.formatTime(taken);
  });

  //  activeSectionId = signal<number | null>(1);
  private _prevActiveSectionId: number | null = null;
  currentSection = computed<Section | null>(() => {
    const id = this.activeSectionId();
    if (id == null) return null;
    return this.sections().find(s => s.id === id) || null;
  });
  // local question number (within section)
  currentQuestionNumber = computed(() => this.currentQuestionIndex() + 1);
  attemptService: any;
  progressLabel = computed(() => {
    const sec = this.currentSection();
    const totalInSection = sec?.totalQuestions ?? this.totalQuestions();
    return `Question ${this.currentQuestionNumber()} of ${totalInSection}`;
  });
  isEssayQuestion = computed(() => {
    const type = this.getCurrentQuestion()?.type;
    return type === 'SHORT_TEXT' || type === 'LONG_TEXT';
  });

  // Modal state
  showConfirmModal = signal(false);
  isSubmitting = signal(false);
  attemptedCount = computed(() => {
    const map = this.answeredQuestions();
    return Object.values(map).filter(s => s === 'green').length;
  });
  markedCount = computed(() => {
    const map = this.answeredQuestions();
    return Object.values(map).filter(s => s === 'yellow').length;
  });
  notAttemptedCount = computed(() => {
    const total = this.totalQuestions();
    const green = Object.values(this.answeredQuestions()).filter(s => s === 'green').length;
    const yellow = Object.values(this.answeredQuestions()).filter(s => s === 'yellow').length;
    return Math.max(0, total - (green + yellow));
  });
  private _timerRef: any = null;
  private _onFullScreenChangeBound = this._onFullScreenChange.bind(this);
  private _isPalettePinned = false;
  // RAF + hysteresis helpers to avoid layout thrash
  private _rafId: number | null = null;
  private _lastPinned = false;
  private _resizeObserver?: ResizeObserver;
  quizId: any;
  // constructor(private http: HttpClient) {}
  constructor(
    private questionApi: QuestionApiService,
    private router: Router,
    private attemptState: AttemptStateService,
    private submissionService: QuestionSubmissionService,
    private submissionResult: SubmissionResultService
  ) { }

  private attemptRestored = false;

  ngOnInit() {

    // 🔥 Restore attempt from storage (refresh-safe)
    this.attemptState.restoreAttempt();

    this.restoreAttemptFromState();

    // ✅ Fullscreen events
    document.addEventListener('fullscreenchange', this._onFullScreenChangeBound);
    document.addEventListener('webkitfullscreenchange', this._onFullScreenChangeBound as any);
    document.addEventListener('mozfullscreenchange', this._onFullScreenChangeBound as any);
    document.addEventListener('MSFullscreenChange', this._onFullScreenChangeBound as any);
  }

  private restoreAttemptFromState() {
    this.attemptState.getAttempt$().pipe(take(1)).subscribe((attempt) => {

      // 🔒 No attempt → redirect (except during submit)
      if (!attempt) {
        if (this.isSubmitting()) return;

        console.error('❌ No attempt found in state, redirecting...');
        this.router.navigate(['/start-assessment']);
        return;
      }

      // ===============================
      // 1️⃣ RESTORE CORE IDENTIFIERS
      // ===============================
      this.attemptId = attempt.attemptId;
      this.quizId = attempt.quizId;

      console.group('🟢 ATTEMPT RESTORED FROM STATE');
      console.log('Attempt ID:', this.attemptId);
      console.log('Full Attempt Object:', attempt);
      console.groupEnd();

      // ===============================
      // 2️⃣ RESTORE START TIME
      // ===============================
      if (attempt.startedAt) {
        this.examStartTime = attempt.startedAt;
      } else {
        const now = Date.now();
        this.examStartTime = now;
        this.attemptState.updateAttempt({
          startedAt: now,
          lastSavedAt: now
        });
      }

      // ===============================
      // 3️⃣ RESTORE ANSWERS ONLY
      // ===============================
      if (attempt.answers) {
        this.userAnswers.set({ ...attempt.answers });
      }

      // ===============================
      // 4️⃣ RESTORE ACTIVE SECTION
      // ===============================
      const restoredSectionId = attempt.activeSectionId ?? 1;
      this.activeSectionId.set(restoredSectionId);

      if (!attempt.activeSectionId) {
        this.attemptState.updateAttempt({
          activeSectionId: restoredSectionId,
          lastSavedAt: Date.now()
        });
      }

      // ===============================
      // 5️⃣ RESTORE QUESTION INDEX
      // ===============================
      if (attempt.currentQuestionIndex != null) {
        this.currentQuestionIndex.set(attempt.currentQuestionIndex);
      }

      // ===============================
      // 6️⃣ MARK RESTORE COMPLETE
      // ===============================
      this.attemptRestored = true;

      // 🔥 Restore palette colors
      if (attempt.questionStatuses) {
        this.answeredQuestions.set(attempt.questionStatuses);
      }

      // ===============================
      // 7️⃣ LOAD QUESTIONS FROM API
      // ===============================
      this.loadQuestionsFromApi();

    });
  }


  private startTimerFromAttempt(attempt: AttemptContext) {
    if (!attempt.examDurationSeconds) return;

    if (!attempt.startedAt) {
      attempt.startedAt = Date.now();
      this.attemptState.updateAttempt({ startedAt: attempt.startedAt });
    }

    let remaining =
      attempt.remainingTimeSeconds ??
      attempt.examDurationSeconds -
      Math.floor((Date.now() - attempt.startedAt) / 1000);

    if (remaining < 0) remaining = 0;

    // 🔥 IMMEDIATE UI UPDATE WITH REAL VALUE
    this.timeSeconds.set(remaining);
    this.timeLeft.set(this.formatTime(remaining));

    this.attemptState.updateAttempt({ remainingTimeSeconds: remaining });

    // ✅ TIMER READY — PREVENTS 00:00:00 FLASH
    this.timerReady.set(true);

    if (this._timerRef) {
      clearInterval(this._timerRef);
      this._timerRef = null;
    }

    this._timerRef = setInterval(() => {
      remaining--;

      if (remaining < 0) remaining = 0;

      this.timeSeconds.set(remaining);
      this.timeLeft.set(this.formatTime(remaining));
      this.attemptState.updateAttempt({ remainingTimeSeconds: remaining });

      if (remaining <= 0) {
        clearInterval(this._timerRef);
        this._timerRef = null;
        this.handleTimeUp(); // ✅ AUTO SUBMIT
      }
    }, 1000);
  }

  private handleTimeUp(): void {
    if (this.isTimeUp()) return; // 🔒 prevent double fire

    console.warn('⏱ TIME UP — auto submitting exam');

    this.isTimeUp.set(true);
    this.isAutoSubmitting.set(true);

    // 🔒 block confirm modal completely
    this.showConfirmModal.set(false);

    // 🛑 stop timer (safety)
    if (this._timerRef) {
      clearInterval(this._timerRef);
      this._timerRef = null;
    }

    // 🚀 submit directly (NO VALIDATION POPUP)
    this.submitAttemptOnTimeUp();
  }

  private submitAttemptOnTimeUp(): void {
    if (!this.attemptId || !this.quizId) {
      console.error('❌ Missing attemptId / quizId on time up');
      return;
    }

    this.isSubmitting.set(true);

    this.submissionService
      .submitAttempt(this.quizId, this.attemptId)
      .subscribe({
        next: (submitResp: SubmitResponse) => {
          this.isSubmitting.set(false);
          this.isAutoSubmitting.set(false);

          this.router.navigate(['/private/end-assessment'], {
            replaceUrl: true,
            state: {
              attemptId: this.attemptId,
              totalQuestions: this.totalQuestions(),
              answered: submitResp.stats.attempted,
              timeTaken: this.formatTime(
                this.attemptState.getCurrentAttempt()!.examDurationSeconds
              )
            }
          });

          // 🔥 clear state after navigation
          setTimeout(() => this.attemptState.clear(), 0);
        },
        error: err => {
          console.error('❌ Auto submit failed, forcing end page', err);

          this.router.navigate(['/private/end-assessment'], {
            replaceUrl: true,
            state: { attemptId: this.attemptId }
          });
        }
      });
  }




  private restoreQuestionStatusesFromAttempt(attempt: AttemptContext) {
    const statuses: { [key: number]: Status } = {};

    // 1️⃣ All saved answers → green
    Object.entries(attempt.answers || {}).forEach(([qId, answer]) => {
      const id = Number(qId);
      statuses[id] = answer != null ? 'green' : 'red';
    });

    // 2️⃣ Marked for review → yellow (overrides previous)
    (attempt.markedForReview || []).forEach(id => {
      statuses[id] = 'yellow';
    });

    // 3️⃣ Fill remaining unanswered → white
    this.questions().forEach((q, idx) => {
      const global = idx + 1; // if using global numbering
      if (!statuses[global]) statuses[global] = 'white';
    });

    this.answeredQuestions.set(statuses);

    // Update per-section stats for sidebar
    this.updateSectionStats();
  }


  private restoreAnswerForGlobal(global: number) {
    const saved = this.userAnswers()[global] ?? null;

    this.selectedOptionId.set(
      typeof saved === 'number' ? saved : null
    );

    this.selectedEssayText.set(
      typeof saved === 'string' ? saved : ''
    );
  }

  isLastQuestionOfLastSection(): boolean {
    const sec = this.currentSection();
    if (!sec) return true;

    const sections = this.sections();
    if (sections.length === 0) return true;

    const isLastSection =
      sec.id === sections[sections.length - 1].id;

    const isLastQuestion =
      this.currentQuestionIndex() === sec.totalQuestions - 1;

    return isLastSection && isLastQuestion;
  }


  private applyQuizFromApi(quiz: any) {
    if (!quiz || !Array.isArray(quiz.sections)) return;

    // ----------------------------
    // 1️⃣ EXAM METADATA
    // ----------------------------
    this.examTitle.set(quiz.title);

    this.attemptState.updateAttempt({
      examDurationSeconds: quiz.timeLimitSeconds
    });

    // ----------------------------
    // 2️⃣ BUILD SECTIONS & QUESTIONS
    // ----------------------------
    const sectionsFromDb: Section[] = [];
    const questionsFromDb: Question[] = [];

    quiz.sections
      .sort((a: any, b: any) => a.position - b.position)
      .forEach((sec: any) => {
        const rawQuestions =
          Array.isArray(sec.questions)
            ? sec.questions
            : Array.isArray(sec.questionMappings)
              ? sec.questionMappings.map((qm: any) => qm.question)
              : [];

        const normalizedQuestions = this.normalizeRawQuestions(rawQuestions);

        sectionsFromDb.push({
          id: sec.id,
          title: sec.title,
          position: sec.position,
          totalQuestions: normalizedQuestions.length,
          answered: 0,
          notAnswered: normalizedQuestions.length
        });

        questionsFromDb.push(...normalizedQuestions);
      });

    // ----------------------------
    // 3️⃣ SET BASE STATE
    // ----------------------------
    this.sections.set(sectionsFromDb);
    this.questions.set(questionsFromDb);
    this.totalQuestions.set(questionsFromDb.length);

    this.attemptState.updateAttempt({
      totalQuestions: questionsFromDb.length
    });

    // ----------------------------
    // 4️⃣ GET ATTEMPT ONCE ✅
    // ----------------------------
    const attempt = this.attemptState.getCurrentAttempt();

    const firstSectionId = sectionsFromDb[0]?.id ?? null;
    const sectionId = attempt?.activeSectionId ?? firstSectionId;

    this.activeSectionId.set(sectionId);

    const maxIndex =
      (sectionsFromDb.find(s => s.id === sectionId)?.totalQuestions ?? 1) - 1;

    this.currentQuestionIndex.set(
      Math.min(attempt?.currentQuestionIndex ?? 0, maxIndex)
    );

    // ----------------------------
    // 5️⃣ RESTORE / INIT STATUS
    // ----------------------------
    const savedStatuses = attempt?.questionStatuses;

    if (savedStatuses && Object.keys(savedStatuses).length) {
      // 🔥 RESTORE EXACT COLORS (red/green/yellow)
      this.answeredQuestions.set(savedStatuses);
    } else {
      // First time only → initialize all white
      const statusMap: { [key: number]: Status } = {};
      questionsFromDb.forEach((_, idx) => {
        statusMap[idx + 1] = 'white';
      });

      this.answeredQuestions.set(statusMap);

      // Save initial state
      this.attemptState.updateAttempt({
        questionStatuses: statusMap
      });
    }

    // ----------------------------
    // 6️⃣ UI SYNC
    // ----------------------------
    this.updateSectionStats();
    setTimeout(() => this.updateSidebarPalettePosition(), 50);

    // ----------------------------
    // 7️⃣ FORCE FIRST QUESTION
    // ----------------------------
    setTimeout(() => {
      if (!this.currentSection() && sectionsFromDb.length > 0) {
        this.activeSectionId.set(sectionsFromDb[0].id);
        this.currentQuestionIndex.set(0);
      }

      const q = this.getCurrentQuestion();
      if (q) this.restoreAnswerForQuestion(q);
    }, 0);

    // ----------------------------
    // 8️⃣ START TIMER ✅ (FINAL & CORRECT)
    // ----------------------------
    if (attempt) {
      console.log('⏱ Starting timer after quiz metadata loaded');
      this.startTimerFromAttempt(attempt);
    }
  }

  private normalizeRawQuestions(raw: any[]): Question[] {
    return raw
      .sort((a, b) => a.position - b.position)
      .map((q: any) => ({
        id: q.id,
        text: q.text,
        code: undefined,
        options: q.options
          ? q.options
            .sort((a: any, b: any) => a.position - b.position)
            .map((o: any) => ({
              id: o.id,
              text: o.text
            }))
          : q.type === 'TRUE_FALSE'
            ? [
              { id: 1, text: 'true' },
              { id: 2, text: 'false' }
            ]
            : [],
        marks: q.points ?? 1,
        type: q.type
      }));
  }

  private mapApiQuestionType(type: string): string {
    return type; // MCQ_SINGLE, MCQ_MULTI, TRUE_FALSE, SHORT_TEXT, NUMERIC
  }

  private getSectionStartIndex(sectionId: number): number {
    const sections = this.sections();
    const idx = sections.findIndex(s => s.id === sectionId);

    if (idx === -1) return 0;

    return sections
      .slice(0, idx)
      .reduce((sum, s) => sum + s.totalQuestions, 0);
  }

  private getGlobalIndexFromLocal(sectionId: number, localIndexZeroBased: number) {
    return this.getSectionStartIndex(sectionId) + localIndexZeroBased;
  }
  private getGlobalQuestionNumber(sectionId: number, localNumberOneBased: number) {
    return this.getSectionStartIndex(sectionId) + localNumberOneBased; // one-based global
  }

  private loadQuestionsFromApi() {
    console.log('🟡 loadQuestionsFromApi called');
    console.log('🟡 quizId:', this.quizId);

    this.questionApi.getQuiz(this.quizId).subscribe({
      next: (quiz: any) => {
        console.log('🟢 RAW QUIZ RESPONSE:', quiz);
        this.applyQuizFromApi(quiz);
      },
      error: (err: any) => console.error('❌ Failed to load quiz', err)
    });
  }

  ngAfterViewInit() {
    setTimeout(() => this.updateSidebarPalettePosition(), 0);
    window.addEventListener('resize', this.updateSidebarPalettePositionBound, { passive: true });
    window.addEventListener('scroll', this.updateSidebarPalettePositionBound, { passive: true });
    // Observe only the question area and question actions to avoid observing the sidebar (prevents feedback loop)
    if ('ResizeObserver' in window && this.questionSection?.nativeElement) {
      this._resizeObserver = new ResizeObserver(() => this.updateSidebarPalettePosition());
      this._resizeObserver.observe(this.questionSection.nativeElement);
      if (this.questionActions?.nativeElement) {
        this._resizeObserver.observe(this.questionActions.nativeElement);
      }
    }
  }
  ngOnDestroy() {
    if (this._timerRef) { clearInterval(this._timerRef); this._timerRef = null; }
    document.removeEventListener('fullscreenchange', this._onFullScreenChangeBound);
    document.removeEventListener('webkitfullscreenchange', this._onFullScreenChangeBound as any);
    document.removeEventListener('mozfullscreenchange', this._onFullScreenChangeBound as any);
    document.removeEventListener('MSFullscreenChange', this._onFullScreenChangeBound as any);
    window.removeEventListener('resize', this.updateSidebarPalettePositionBound);
    window.removeEventListener('scroll', this.updateSidebarPalettePositionBound);
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = undefined;
    }
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
  // ---------------- layout/pinning helpers (robust, avoids thrash) ----------------
  private updateSidebarPalettePositionBound = this.updateSidebarPalettePosition.bind(this);
  private updateSidebarPalettePosition() {
    // coalesce frames (keep requestAnimationFrame usage)
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._rafId = requestAnimationFrame(() => {
      this._rafId = null;
      const paletteEl = this.sidebarPaletteActions?.nativeElement as HTMLElement | undefined;
      if (!paletteEl) return;

      if (paletteEl.style.position === 'absolute' || paletteEl.classList.contains('pinned-to-question-actions')) {
        paletteEl.style.position = '';
        paletteEl.style.top = '';
        paletteEl.style.left = '';
        paletteEl.style.right = '';
        paletteEl.classList.remove('pinned-to-question-actions');
      }
      // Hint to the browser that this element will remain stable 
      paletteEl.style.willChange = 'transform';
    });
  }
  private _onFullScreenChange() {
    const fsElement = (document as any).fullscreenElement
      || (document as any).webkitFullscreenElement
      || (document as any).mozFullScreenElement
      || (document as any).msFullscreenElement;
    const assessmentEl = this.assessmentRoot?.nativeElement;
    const isAssessmentFS = fsElement && assessmentEl && fsElement === assessmentEl;
    if (isAssessmentFS) {
      // component root is fullscreen
      this.isMaximized.set(true);
      // add helper class on the element itself (used by some rules)
      assessmentEl.classList.add('assessment-fullscreen-active');
    } else if (fsElement) {
      // some other element (document) is fullscreen — we'll still mark maximized
      this.isMaximized.set(true);
      // also add the helper class to documentElement for backward compatibility
      document.documentElement.classList.add('assessment-fullscreen-active');
    } else {
      // no fullscreen element -> exited fullscreen
      this.isMaximized.set(false);
      // remove helper classes from both locations to be safe
      if (assessmentEl) assessmentEl.classList.remove('assessment-fullscreen-active');
      document.documentElement.classList.remove('assessment-fullscreen-active');
      this.restoreActiveSection();
    }
    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }
  private restoreActiveSection() {
    if (this._prevActiveSectionId != null) {
      this.activeSectionId.set(this._prevActiveSectionId);
      this._prevActiveSectionId = null;
    } else {
      this.activeSectionId.set(this.sections()[0]?.id ?? null);
    }
  }
  // ---------------- per-section stats update ----------------
  private updateSectionStats() {
    const statuses = this.answeredQuestions();
    const updated = this.sections().map(s => {
      const startGlobalOneBased = this.getSectionStartIndex(s.id) + 1;
      const endGlobalOneBased = startGlobalOneBased + s.totalQuestions - 1;
      let attempted = 0;
      for (let g = startGlobalOneBased; g <= endGlobalOneBased; g++) {
        if (statuses[g] === 'green') attempted++;
      }
      return { ...s, answered: attempted, notAnswered: Math.max(0, s.totalQuestions - attempted) };
    });
    this.sections.set(updated);
  }
  //  question navigation & status
  private setQuestionStatusGlobal(globalQNum: number, status: Status) {
    const updated = { ...this.answeredQuestions(), [globalQNum]: status };

    this.answeredQuestions.set(updated);
    this.updateSectionStats();

    this.attemptState.updateAttempt({
      questionStatuses: updated,
      lastSavedAt: Date.now()
    });
  }


  private setQuestionStatusLocal(localNumOneBased: number, status: Status) {
    const sec = this.currentSection();
    if (!sec) return;
    const global = this.getGlobalQuestionNumber(sec.id, localNumOneBased);
    this.setQuestionStatusGlobal(global, status);
  }
  private markCurrentAsVisitedIfNeeded() {
    const sec = this.currentSection();
    if (!sec) return;
    const localNum = this.currentQuestionNumber();
    const global = this.getGlobalQuestionNumber(sec.id, localNum);
    const status = this.answeredQuestions()[global];
    if (status === 'white') this.setQuestionStatusGlobal(global, 'red');
  }
  private restoreAnswerForQuestion(question: Question | null) {
    if (!question) return;

    const sec = this.currentSection();
    if (!sec) return;

    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );

    const saved = this.userAnswers()[global];

    // MCQ SINGLE
    if (Array.isArray(saved) && saved.length === 1) {
      const opt = question.options.find(o => o.text === saved[0]);
      this.selectedOptionId.set(opt ? opt.id : null);
      return;
    }

    // TEXT
    if (typeof saved === 'string') {
      this.selectedEssayText.set(saved);
      return;
    }

    // NUMERIC
    if (typeof saved === 'number') {
      this.numericAnswer.set(saved);
      return;
    }

    // MCQ SINGLE
    if (Array.isArray(saved) && saved.length > 1) {
      const ids = question.options
        .filter(o => saved.includes(o.text))
        .map(o => o.id);
      this.selectedOptionIds.set(ids);
      return;
    }


    // CLEAR
    this.selectedOptionId.set(null);
    this.selectedEssayText.set('');
    this.numericAnswer.set(null);
  }



  onPreviousQuestion() {
    this.markUnansweredAsRedBeforeLeave();
    this.markCurrentAsVisitedIfNeeded();
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() - 1);
    } else {
      const curSecId = this.currentSection()?.id;
      if (!curSecId) return;
      const idx = this.sections().findIndex(s => s.id === curSecId);
      if (idx > 0) {
        const prevSec = this.sections()[idx - 1];
        this.switchSection(prevSec.id);
        this.currentQuestionIndex.set(prevSec.totalQuestions - 1);
      }
    }
    // Update attempt state in service
    this.attemptState.updateAttempt({ currentQuestionIndex: this.currentQuestionIndex() });
    const sec = this.currentSection();
    if (!sec) return;
    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );
    const nextQ = this.getCurrentQuestion();
    this.restoreAnswerForQuestion(nextQ);
    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }

  private attemptId!: number;
  numericAnswer = signal<number | null>(null);
  private getSelectedOptionText(
    question: any,
    optionId: number | null
  ): string | null {
    if (!question || optionId == null) return null;
    // adjust property name if needed: options / answerOptions
    const options = question.options || question.answerOptions;
    if (!options) return null;
    const option = options.find(
      (o: { id: number; text: string }) => o.id === optionId
    );
    return option ? option.text : null;
  }
  private buildAnswer(question: Question): any {
    const type = question.type;
    // MCQ SINGLE
    if (type === 'MCQ_SINGLE') {
      const id = this.selectedOptionId();
      if (id == null) return null;
      const opt = question.options.find(o => o.id === id);
      return opt ? [opt.text] : null; // List<String>
    }
    // MCQ MULTI
    if (type === 'MCQ_MULTI') {
      const ids = this.selectedOptionIds();
      if (!ids.length) return null;
      return question.options
        .filter(o => ids.includes(o.id))
        .map(o => o.text); // List<String>
    }
    // TRUE / FALSE  ✅ STRING
    if (type === 'TRUE_FALSE') {
      const val = this.selectedEssayText();
      return val === 'true' || val === 'false' ? val : null;
    }
    // SHORT / LONG TEXT
    if (type === 'SHORT_TEXT' || type === 'LONG_TEXT') {
      const text = this.selectedEssayText().trim();
      return text.length ? text : null;
    }
    // NUMERIC
    if (type === 'NUMERIC') {
      const val = this.numericAnswer();
      return typeof val === 'number' && !isNaN(val) ? val : null;
    }

    return null;
  }

  selectedOptionIds = signal<number[]>([]);
  onToggleMultiOption(optionId: number) {
    const current = this.selectedOptionIds();
    if (current.includes(optionId)) {
      this.selectedOptionIds.set(current.filter(id => id !== optionId));
    } else {
      this.selectedOptionIds.set([...current, optionId]);
    }
  }
  onNextQuestion() {
    this.markUnansweredAsRedBeforeLeave();

    const sec = this.currentSection();
    const question = this.getCurrentQuestion();
    if (!sec || !question || !this.attemptId) return;

    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );

    const isLast = this.isLastQuestionOfLastSection();

    this.markCurrentAsVisitedIfNeeded();

    const answer = this.buildAnswer(question);

    // ✅ Update UI state
    this.userAnswers.update(prev => ({
      ...prev,
      [global]: answer
    }));

    this.attemptState.updateAttempt({ answers: this.userAnswers() });

    this.setQuestionStatusGlobal(
      global,
      answer !== null ? 'green' : 'red'
    );

    // ✅ BUILD PAYLOAD ONCE (before any mutation)
    const payload = {
      attemptId: this.attemptId,
      questionId: question.id,
      answer
    };

    console.group('📦 SAVE QUESTION');
    console.log('📤 Payload:', payload);
    console.groupEnd();

    // ✅ SAVE TO DB
    this.submissionService.saveOrUpdate(payload).subscribe({
      next: () => {
        console.log('✅ Question saved successfully to database');


        // 🔴 CRITICAL: STOP HERE if last question
        if (isLast) {
          console.log('🏁 Final question reached');

          this.showExamCompletionNotice();
          return;
        }


        // ✅ Navigate ONLY if not last
        this.moveToNextQuestion(sec);
      },
      error: err => {
        console.error('❌ Save question failed', err);
        console.error('❌ Failed payload:', payload);
      }
    });
  }
  private showExamCompletionNotice() {
    this.showFinishNotice.set(true);
  }




  private moveToNextQuestion(sec: Section) {
    if (this.currentQuestionIndex() < sec.totalQuestions - 1) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() + 1);
    } else {
      const idx = this.sections().findIndex(s => s.id === sec.id);
      if (idx < this.sections().length - 1) {
        this.switchSection(this.sections()[idx + 1].id);
      }
    }

    // Update attempt state in service
    this.attemptState.updateAttempt({ currentQuestionIndex: this.currentQuestionIndex() });

    const nextGlobal = this.getGlobalQuestionNumber(
      this.currentSection()!.id,
      this.currentQuestionNumber()
    );
    const prevQ = this.getCurrentQuestion();
    this.restoreAnswerForQuestion(prevQ);
  }
  onMarkForReview() {
    console.log('📌 Mark for Review clicked');

    const sec = this.currentSection();
    if (!sec || !this.attemptId) {
      console.warn('❌ Missing section or attemptId', { sec, attemptId: this.attemptId });
      return;
    }

    const question = this.getCurrentQuestion();
    if (!question) {
      console.warn('❌ No current question found');
      return;
    }

    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );

    const currentStatus = this.answeredQuestions()[global];
    const hasAnswer = this.userAnswers()[global] != null;

    console.group('MARK FOR REVIEW');
    console.log('📊 Current Status:', currentStatus);

    // 🔁 TOGGLE LOGIC
    let nextStatus: Status;

    if (currentStatus === 'yellow') {
      nextStatus = hasAnswer ? 'green' : 'red';
      console.log('Unmarking from review → Status:', nextStatus);
    } else {
      nextStatus = 'yellow';
      console.log('Marking for review → Status: yellow');
    }


    console.groupEnd();

    // ✅ Update UI
    this.setQuestionStatusGlobal(global, nextStatus);


    // ✅ Backend sync (true = mark, false = unmark)
    const markForReview = nextStatus === 'yellow';

    this.submissionService
      .markForReview(this.attemptId, question.id, markForReview)
      .subscribe({
        next: () => {
          console.log('Backend updated successfully - Question', markForReview ? 'marked for review' : 'unmarked from review');
        },
        error: err => {
          console.error('❌ Backend update failed (UI already updated)', err);
          console.error('❌ Failed to', markForReview ? 'mark' : 'unmark', 'question ID:', question.id);
        }
      });

    // 🧠 Update local attempt state
    this.attemptState.updateAttempt({
      markedForReview: markForReview
        ? [...new Set([
          ...(this.attemptState.getCurrentAttempt()?.markedForReview || []),
          global
        ])]
        : (this.attemptState.getCurrentAttempt()?.markedForReview || [])
          .filter(q => q !== global)
    });

    console.log('📘 Attempt state updated', {
      markedForReview:
        this.attemptState.getCurrentAttempt()?.markedForReview
    });
  }

  onClearSelection() {
    const sec = this.currentSection();
    if (!sec || !this.attemptId) return;
    const question = this.getCurrentQuestion();
    if (!question) return;
    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );

    console.group('🗑️ CLEAR SELECTION');
    console.log('📊 Previous Answer:', this.userAnswers()[global]);
    console.groupEnd();

    // ✅ UI FIRST
    this.selectedOptionId.set(null);
    this.selectedEssayText.set('');
    this.numericAnswer.set(null);
    this.userAnswers.update(prev => ({ ...prev, [global]: null }));
    this.setQuestionStatusGlobal(global, 'red');


    // ✅ BACKEND DELETE
    this.submissionService
      .clearResponse(this.attemptId, question.id)
      .subscribe({
        next: () => {
          console.log(' Answer cleared successfully from database');
        },
        error: err => {
          if (err.status !== 404) {
            console.error('❌ Clear failed', err);
            console.error('❌ Failed to clear question ID:', question.id);
          } else {
            console.warn('⚠️ Clear ignored (already cleared on server)');
          }
        }
      });

    // Update attempt state in service
    this.attemptState.updateAttempt({
      answers: this.userAnswers()
    });

    const payload = {
      attemptId: this.attemptId,
      questionId: question.id,
      cleared: true
    };
    console.log('📤 Clear payload sent:', payload);
  }
  goToQuestion(localQuestionNum: number) {
    this.markUnansweredAsRedBeforeLeave();
    this.markCurrentAsVisitedIfNeeded();
    const sec = this.currentSection();
    if (!sec) return;
    const idx = Math.max(0, Math.min(sec.totalQuestions - 1, localQuestionNum - 1));
    this.currentQuestionIndex.set(idx);

    // Update attempt state in service
    this.attemptState.updateAttempt({
      currentQuestionIndex: idx
    });
    const global = this.getGlobalQuestionNumber(sec.id, idx + 1);

    setTimeout(() => {
      const q = this.getCurrentQuestion();
      if (q) {
        this.restoreAnswerForQuestion(q);
      }
    }, 0);
  }

  switchSection(sectionId: number) {
    this.markUnansweredAsRedBeforeLeave();
    if (this.activeSectionId() === sectionId) return;

    this._prevActiveSectionId = this.activeSectionId();
    this.activeSectionId.set(sectionId);

    // reset question index inside this section
    this.currentQuestionIndex.set(0);

    // restore UI answer for first question in this section
    const q = this.getCurrentQuestion();
    if (q) {
      this.restoreAnswerForQuestion(q);
    }

    // persist in AttemptContext
    this.attemptState.updateAttempt({
      activeSectionId: sectionId,
      currentQuestionIndex: 0,
      lastSavedAt: Date.now()
    });

    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }
  private markUnansweredAsRedBeforeLeave() {
    const sec = this.currentSection();
    if (!sec) return;

    const global = this.getGlobalQuestionNumber(
      sec.id,
      this.currentQuestionNumber()
    );

    const hasAnswer = this.userAnswers()[global] != null;
    const currentStatus = this.answeredQuestions()[global];

    // Mark visited-but-unanswered
    if (!hasAnswer && (currentStatus === 'white' || !currentStatus)) {
      this.setQuestionStatusGlobal(global, 'red');
    }
  }


  getQuestionNumbers(): number[] {
    const sec = this.currentSection();
    const total = sec?.totalQuestions ?? 0;
    return Array.from({ length: Math.max(0, total) }, (_, i) => i + 1);
  }
  getCurrentQuestion(): Question | null {
    const sec = this.currentSection();
    if (!sec) return null;
    const idx = this.currentQuestionIndex();
    return sec.id != null
      ? this.questions().slice(
        this.getSectionStartIndex(sec.id),
        this.getSectionStartIndex(sec.id) + sec.totalQuestions
      )[idx] || null
      : null;
  }


  isAnswered(localQNum: number) {
    const sec = this.currentSection();
    if (!sec) return false;
    const global = this.getGlobalQuestionNumber(sec.id, localQNum);
    const status = this.answeredQuestions()[global];
    return !!(status && status !== 'white');
  }
  getQuestionStatus(localQNum: number) {
    const sec = this.currentSection();
    if (!sec) return 'white';
    const global = this.getGlobalQuestionNumber(sec.id, localQNum);
    return this.answeredQuestions()[global] || 'white';
  }

  onSubmitExam() {
    if (this.isTimeUp()) return; // 🔥 BLOCK popup
    this.showConfirmModal.set(true);
  }

  cancelSubmission() {
    this.showConfirmModal.set(false);
  }

  confirmSubmission() {
    if (!this.attemptId || !this.quizId) {
      console.error('❌ Attempt or Quiz ID missing');
      return;
    }

    console.group('CONFIRM SUBMISSION');
    console.log(' Attempt ID:', this.attemptId);
    console.log(' Quiz ID:', this.quizId);
    console.log(' Timestamp:', new Date().toISOString());
    console.log(' Final Stats:', {
      attempted: this.attemptedCount(),
      marked: this.markedCount(),
      notAttempted: this.notAttemptedCount()
    });
    console.groupEnd();

    this.isSubmitting.set(true); // 🔥 Set loading state

    // 🛑 STOP TIMER FIRST
    if (this._timerRef) {
      clearInterval(this._timerRef);
      this._timerRef = null;
    }

    console.log(' Validating attempt before submission...');
    this.submissionService
      .validateAttempt(this.quizId, this.attemptId)
      .subscribe({
        next: () => {
          console.log(' Validation successful, proceeding with submission...');
          this.submitAttempt();
        },
        error: err => {
          this.isSubmitting.set(false);
          console.error('❌ Validation failed', err);
          alert(err.error?.message || 'Validation failed');
          this.showConfirmModal.set(false);
        }
      });
  }
  onReviewAnswers() {
    // Close dialog
    this.showFinishNotice.set(false);

    // Take student back to question area
    this.questionSection?.nativeElement?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  goToSubmitSection() {
    // Close finish notice popup
    this.showFinishNotice.set(false);

    // Small delay so dialog closes smoothly
    setTimeout(() => {
      this.onSubmitExam();  // 🔥 OPEN CONFIRM MODAL
    }, 200);
  }


  isTimeCritical = computed(() => {
    const time = this.timeLeft();
    if (!time) return false;

    const parts = time.split(':').map(Number);

    let totalSeconds = 0;

    if (parts.length === 3) {
      // HH:MM:SS
      totalSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) {
      // MM:SS
      totalSeconds = parts[0] * 60 + parts[1];
    }

    return totalSeconds <= 180; // 🔥 last 5 minutes
  });


  private submitAttempt() {
    console.log('📤 Submitting attempt to server...');

    const attempt = this.attemptState.getCurrentAttempt();

    if (!attempt) {
      console.error('❌ Attempt not found');
      return;
    }

    const totalDuration = attempt.examDurationSeconds;
    const remainingTime = attempt.remainingTimeSeconds;

    if (
      totalDuration == null ||
      remainingTime == null ||
      totalDuration < remainingTime
    ) {
      console.error('❌ Invalid timing data', { totalDuration, remainingTime });
      return;
    }

    // ✅ EXAM LOGIC
    const secondsTaken = Math.max(0, totalDuration - remainingTime);
    const timeTaken = this.formatTime(secondsTaken);

    this.submissionService
      .submitAttempt(this.quizId, this.attemptId)
      .subscribe({
        next: (submitResp: SubmitResponse) => {

          const quizTotalQuestions = this.totalQuestions();

          this.showConfirmModal.set(false);
          this.isSubmitting.set(false);

          console.group('SUBMISSION SUCCESSFUL');
          console.log(' Total Duration:', totalDuration);
          console.log(' Remaining Time:', remainingTime);
          console.log(' Time Taken:', timeTaken);
          console.log(' Attempted:', submitResp.stats.attempted);
          console.log(' Marked for Review:', submitResp.stats.markedForReview);
          console.log(' Not Attempted:', submitResp.stats.notAttempted);
          console.groupEnd();

          this.router.navigate(['/private/end-assessment'], {
            replaceUrl: true,
            state: {
              attemptId: this.attemptId,
              totalQuestions: quizTotalQuestions,
              answered: submitResp.stats.attempted,
              timeTaken   // ✅ DERIVED FROM TIMER
            }
          });

          // ✅ Clear attempt AFTER navigation
          setTimeout(() => this.attemptState.clear(), 0);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          console.error('❌ Submission failed', err);
          alert('Submit failed. Please try again.');
          this.showConfirmModal.set(false);
        }
      });
  }




  private formatTime(totalSeconds: number): string {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    const two = (n: number) => n.toString().padStart(2, '0');
    return `${two(h)}:${two(m)}:${two(s)}`;
  }
  // Fullscreen / maximize
  // Use the assessmentRoot element for fullscreen to maximize only the component
  async toggleMaximize() {
    // Prefer the component root element so only the assessment is fullscreen
    const targetEl = this.assessmentRoot?.nativeElement ?? document.documentElement;
    if (!targetEl) return;
    try {
      if (!this.isMaximized()) {
        // remember the previously active section so we can restore it after exit
        this._prevActiveSectionId = this.activeSectionId();
        if (targetEl.requestFullscreen) await targetEl.requestFullscreen();
        else if ((targetEl as any).webkitRequestFullscreen) await (targetEl as any).webkitRequestFullscreen();
        else if ((targetEl as any).mozRequestFullScreen) await (targetEl as any).mozRequestFullScreen();
        else if ((targetEl as any).msRequestFullscreen) await (targetEl as any).msRequestFullscreen();
        // add helper class to the component root as an extra hook
        try { targetEl.classList.add('assessment-fullscreen-active'); } catch (e) { /* ignore */ }
        this.isMaximized.set(true);
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if ((document as any).webkitExitFullscreen) await (document as any).webkitExitFullscreen();
        else if ((document as any).mozCancelFullScreen) await (document as any).mozCancelFullScreen();
        else if ((document as any).msExitFullscreen) await (document as any).msExitFullscreen();
        // remove helper classes
        try {
          targetEl.classList.remove('assessment-fullscreen-active');
          document.documentElement.classList.remove('assessment-fullscreen-active');
        } catch (e) { /* ignore */ }
        this.isMaximized.set(false);
        this.restoreActiveSection();
      }
    } catch (err) {
      console.error('Fullscreen toggle failed', err);
    } finally {
      // allow layout to settle then recompute pinned positions
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    }
  }
  private async enterFullscreenAndHideTabs() {
    await this.toggleMaximize();
  }
  private async exitFullscreenAndRestoreTabs() {
    await this.toggleMaximize();
  }

}