import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectionStrategy, signal, computed, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { RadioButtonModule } from 'primeng/radiobutton';
import { FormsModule } from '@angular/forms';
// import { QuestionPalette } from '../question-palette/question-palette';
import { QuestionApiService } from '../../../core/services/question-api.service';
import { Router, ActivatedRoute } from '@angular/router';
type Status = 'white' | 'red' | 'green' | 'yellow';

interface Question {
  id: number;
  text: string;
  code?: string;
  options: string[];
  marks: number;
  type: string;
}

interface Section {
  id: number;
  name: string;
  totalQuestions: number;
  answered: number;
  notAnswered?: number;
}

@Component({
  selector: 'app-attempt-assessment',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule, RadioButtonModule, FormsModule],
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

  // Make sections reactive (signal) so template updates when counts change
  sections = signal<Section[]>([
    { id: 1, name: 'Aptitude', totalQuestions: 20, answered: 0, notAnswered: 20 },
    { id: 2, name: 'Technical', totalQuestions: 20, answered: 0, notAnswered: 20 },
    { id: 3, name: 'Essay', totalQuestions: 3, answered: 0, notAnswered: 3 },
  ]);

  // currentQuestionIndex is local index within the active section (0-based)
  currentQuestionIndex = signal<number>(0);

  selectedAnswer = signal<string | null>(null);
  // userAnswers stored keyed by global question number (1-based)
  userAnswers = signal<{ [key: number]: string | null }>({});
  // answered status stored keyed by global question number (1-based)
  answeredQuestions = signal<{ [key: number]: Status }>({});

  timeLeft = signal('00:09:52');
  timeSeconds = signal(9 * 60 + 52);
  isMaximized = signal(false);
  examTitle = signal('Software Engineering Intern - Aptitude Test');

  activeSectionId = signal<number | null>(1);
  private _prevActiveSectionId: number | null = null;

  currentSection = computed<Section | null>(() => {
    const id = this.activeSectionId();
    if (id == null) return null;
    return this.sections().find(s => s.id === id) || null;
  });

  // local question number (within section)
  currentQuestionNumber = computed(() => this.currentQuestionIndex() + 1);

  // overall total (sum of all sections)
  private computeTotalSum() {
    return this.sections().reduce((s, sec) => s + (sec.totalQuestions || 0), 0);
  }

  progressLabel = computed(() => {
    const sec = this.currentSection();
    const totalInSection = sec?.totalQuestions ?? this.totalQuestions();
    return `Question ${this.currentQuestionNumber()} of ${totalInSection}`;
  });

  isEssayQuestion = computed(() => {
    const q = this.getCurrentQuestion();
    return q?.type?.toLowerCase().includes('essay') ?? false;
  });

  // Modal state
  showConfirmModal = signal(false);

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

  // constructor(private http: HttpClient) {}
  quizId: number = 1;

  constructor(private questionApi: QuestionApiService, private router: Router, private route: ActivatedRoute) {}



  ngOnInit() {
    this.route.params.subscribe(params => {
      this.quizId = params['id'] ? +params['id'] : 1;
    });

    // set totals from sections
    const sum = this.computeTotalSum();
    this.totalQuestions.set(sum);

    // init timer
    const parts = this.timeLeft().split(':').map(p => parseInt(p, 10));
    let secs = 0;
    if (parts.length === 3) secs = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else if (parts.length === 2) secs = parts[0] * 60 + parts[1];
    else secs = parseInt(this.timeLeft(), 10) || 0;
    this.timeSeconds.set(secs);
    this.timeLeft.set(this.formatTime(secs));
    this._timerRef = setInterval(() => {
      const s = this.timeSeconds() - 1;
      if (s <= 0) {
        this.timeSeconds.set(0);
        this.timeLeft.set('00:00:00');
        clearInterval(this._timerRef);
        this._timerRef = null;
        this.onSubmitExam();
      } else {
        this.timeSeconds.set(s);
        this.timeLeft.set(this.formatTime(s));
      }
    }, 1000);

    // fullscreen events
    document.addEventListener('fullscreenchange', this._onFullScreenChangeBound);
    document.addEventListener('webkitfullscreenchange', this._onFullScreenChangeBound as any);
    document.addEventListener('mozfullscreenchange', this._onFullScreenChangeBound as any);
    document.addEventListener('MSFullscreenChange', this._onFullScreenChangeBound as any);

    // load questions
    // this.loadQuestionsFromJson();
    this.loadQuestionsFromApi();

  }


private extractQuestionsFromResponse(quiz: any): any[] {
  if (!quiz || !Array.isArray(quiz.sections)) return [];

  return quiz.sections.flatMap(
    (section: any) => Array.isArray(section.questions) ? section.questions : []
  );
}


private normalizeRawQuestions(raw: any[]): Question[] {
  return raw.map((q: any, idx: number) => ({
    id: q.id ?? idx + 1,
    text: q.text,
    code: undefined,
    options: q.options
      ? q.options
          .sort((a: any, b: any) => a.position - b.position)
          .map((o: any) => o.text)
      : q.type === 'TRUE_FALSE'
        ? ['True', 'False']
        : [],
    marks: q.points ?? 1,
    type: this.mapApiQuestionType(q.type)
  }));
}

private mapApiQuestionType(type: string): string {
  switch (type) {
    case 'MCQ_SINGLE':
      return 'Single Correct Answer';
    case 'TRUE_FALSE':
      return 'True/False';
    case 'SHORT_TEXT':
      return 'Essay';
    default:
      return 'Single Correct Answer';
  }
}


  private getSectionStartIndex(sectionId: number): number {
    // return 0-based global start index for a section
    let start = 0;
    for (const s of this.sections()) {
      if (s.id === sectionId) break;
      start += s.totalQuestions;
    }
    return start;
  }

  private getGlobalIndexFromLocal(sectionId: number, localIndexZeroBased: number) {
    return this.getSectionStartIndex(sectionId) + localIndexZeroBased;
  }

  private getGlobalQuestionNumber(sectionId: number, localNumberOneBased: number) {
    return this.getSectionStartIndex(sectionId) + localNumberOneBased; // one-based global
  }

  private applyLoadedQuestions(raw: any[]) {
    const normalized = this.normalizeRawQuestions(raw || []);
    const totalNeeded = this.computeTotalSum();

 
    const adjusted: Question[] = [];
    for (let i = 0; i < totalNeeded; i++) {
      if (i < normalized.length) {
        adjusted.push({ ...normalized[i], id: i + 1 });
      } else {
      
        adjusted.push({
          id: i + 1,
          text: `Placeholder question ${i + 1} (content missing)`,
          options: [],
          marks: 1,
          type: 'Single Correct Answer',
        });
      }
    }

    this.questions.set(adjusted);
    this.totalQuestions.set(totalNeeded);

    
    const map: { [key: number]: Status } = {};
    for (let i = 1; i <= totalNeeded; i++) map[i] = 'white';
    this.answeredQuestions.set(map);

    // reset index & answers
    this.currentQuestionIndex.set(0);
    this.userAnswers.set({});
    const currentGlobal = this.getGlobalQuestionNumber(this.activeSectionId() ?? 1, 1);
    this.selectedAnswer.set(this.userAnswers()[currentGlobal] ?? null);

    // compute initial per-section stats
    this.updateSectionStats();

    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }

  // private loadQuestionsFromJson() {
  //   this.http.get<any>('assets/questions.json', { observe: 'response' }).subscribe({
  //     next: (resp) => {
  //       const payload = resp.body;
  //       const extracted = this.extractQuestionsFromResponse(payload);

  //       if (!extracted || extracted.length === 0) {
  //         const maybeText = payload?.text ?? payload?.title ?? payload?.question;
  //         if (maybeText && typeof payload === 'object') {
  //           this.applyLoadedQuestions([payload]);
  //           return;
  //         }

  //         this.applyLoadedQuestions([]);
  //         console.warn('No questions array found in assets/questions.json; check payload shape.');
  //         return;
  //       }

  //       this.applyLoadedQuestions(extracted);
  //     },
  //     error: (err) => {
  //       console.error('Failed to load assets/questions.json', err);
  //       // still create placeholders
  //       this.applyLoadedQuestions([]);
  //     }
  //   });
  // }
private loadQuestionsFromApi() {
  this.questionApi.getQuiz(this.quizId).subscribe({
    next: (quiz: any) => {
      this.examTitle.set(quiz.title || 'Quiz');

      const extracted = this.extractQuestionsFromResponse(quiz);

      if (!extracted.length) {
        console.warn('No questions found in quiz response');
      }

      this.applyLoadedQuestions(extracted);
    },
    error: (err) => {
      console.error('Failed to load quiz', err);
      this.applyLoadedQuestions([]);
    }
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

  // Replace your current updateSidebarPalettePosition() implementation with this function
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

    // Hint to the browser that this element will remain stable (helps reduce repaint jitter).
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
      this.activeSectionId.set(this.sections()[0]?.id ?? 1);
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
    this.answeredQuestions.update(prev => ({ ...prev, [globalQNum]: status }));
    this.updateSectionStats();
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

  onPreviousQuestion() {
    this.markCurrentAsVisitedIfNeeded();
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() - 1);
      const newNum = this.currentQuestionNumber();
      const sec = this.currentSection();
      if (sec) {
        const global = this.getGlobalQuestionNumber(sec.id, newNum);
        this.selectedAnswer.set(this.userAnswers()[global] ?? null);
      }
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    } else {
      const curSecId = this.currentSection()?.id;
      if (!curSecId) return;
      const idx = this.sections().findIndex(s => s.id === curSecId);
      if (idx > 0) {
        const prevSec = this.sections()[idx - 1];
        this.switchSection(prevSec.id);
        this.currentQuestionIndex.set(prevSec.totalQuestions - 1);
        const global = this.getGlobalQuestionNumber(prevSec.id, prevSec.totalQuestions);
        this.selectedAnswer.set(this.userAnswers()[global] ?? null);
        setTimeout(() => this.updateSidebarPalettePosition(), 50);
      }
    }
  }

  onNextQuestion() {
    const sec = this.currentSection();
    if (!sec) return;
    const currentLocalNum = this.currentQuestionNumber();
    const selected = this.selectedAnswer();
    const globalCurrent = this.getGlobalQuestionNumber(sec.id, currentLocalNum);

    if (this.isEssayQuestion()) {
      if (selected != null && selected.trim() !== '') {
        this.userAnswers.update(prev => ({ ...prev, [globalCurrent]: selected }));
        this.setQuestionStatusGlobal(globalCurrent, 'green');
      } else {
        const prev = this.answeredQuestions()[globalCurrent];
        if (!prev || prev === 'white') this.setQuestionStatusGlobal(globalCurrent, 'red');
      }
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
      return;
    }

    if (selected != null) {
      this.userAnswers.update(prev => ({ ...prev, [globalCurrent]: selected }));
      this.setQuestionStatusGlobal(globalCurrent, 'green');
    } else {
      this.setQuestionStatusGlobal(globalCurrent, 'red');
    }

    if (this.currentQuestionIndex() < sec.totalQuestions - 1) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() + 1);
      const newLocal = this.currentQuestionNumber();
      const global = this.getGlobalQuestionNumber(sec.id, newLocal);
      this.selectedAnswer.set(this.userAnswers()[global] ?? null);
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    } else {
      const idx = this.sections().findIndex(s => s.id === sec.id);
      if (idx >= 0 && idx < this.sections().length - 1) {
        const next = this.sections()[idx + 1];
        this.switchSection(next.id);
      }
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    }
  }

  onMarkForReview() {
    const sec = this.currentSection();
    if (!sec) return;
    const qNum = this.currentQuestionNumber();
    const global = this.getGlobalQuestionNumber(sec.id, qNum);
    if (this.selectedAnswer() != null) {
      this.userAnswers.update(prev => ({ ...prev, [global]: this.selectedAnswer() }));
    }
    this.setQuestionStatusGlobal(global, 'yellow');

    if (this.currentQuestionIndex() < sec.totalQuestions - 1) {
      this.currentQuestionIndex.set(this.currentQuestionIndex() + 1);
      const newLocal = this.currentQuestionNumber();
      const newGlobal = this.getGlobalQuestionNumber(sec.id, newLocal);
      this.selectedAnswer.set(this.userAnswers()[newGlobal] ?? null);
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    } else {
      const idx = this.sections().findIndex(s => s.id === sec.id);
      if (idx >= 0 && idx < this.sections().length - 1) {
        const next = this.sections()[idx + 1];
        this.switchSection(next.id);
      }
      setTimeout(() => this.updateSidebarPalettePosition(), 50);
    }
  }

  onClearSelection() {
    this.selectedAnswer.set(null);
  }

  goToQuestion(localQuestionNum: number) {
    this.markCurrentAsVisitedIfNeeded();
    const sec = this.currentSection();
    if (!sec) return;
    const idx = Math.max(0, Math.min(sec.totalQuestions - 1, localQuestionNum - 1));
    this.currentQuestionIndex.set(idx);
    const global = this.getGlobalQuestionNumber(sec.id, idx + 1);
    this.selectedAnswer.set(this.userAnswers()[global] ?? null);
    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }

  switchSection(sectionId: number) {
    if (this.activeSectionId() === sectionId) return;
    this._prevActiveSectionId = this.activeSectionId();
    this.activeSectionId.set(sectionId);
    this.currentQuestionIndex.set(0);
    const global = this.getGlobalQuestionNumber(sectionId, 1);
    this.selectedAnswer.set(this.userAnswers()[global] ?? null);
    setTimeout(() => this.updateSidebarPalettePosition(), 50);
  }

  getQuestionNumbers(): number[] {
    const sec = this.currentSection();
    const total = sec?.totalQuestions ?? 0;
    return Array.from({ length: Math.max(0, total) }, (_, i) => i + 1);
  }

  getCurrentQuestion(): Question {
    const arr = this.questions();
    const sec = this.currentSection();
    if (!sec || arr.length === 0) {
      return { id: 0, text: 'No question loaded', options: [], marks: 0, type: 'Single Correct Answer' };
    }
    const globalIdx = this.getGlobalIndexFromLocal(sec.id, this.currentQuestionIndex());
    return arr[globalIdx] ?? { id: 0, text: 'No question loaded', options: [], marks: 0, type: 'Single Correct Answer' };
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

  onSubmitSection() { console.log('Section submitted (mock)'); }

  // open confirmation modal
  onSubmitExam() {
    this.showConfirmModal.set(true);
  }

  cancelSubmission() {
    this.showConfirmModal.set(false);
  }

  confirmSubmission() {
    console.log('Confirmed submission. Payload: ', {
      attempted: this.attemptedCount(),
      marked: this.markedCount(),
      notAttempted: this.notAttemptedCount()
    });

    // TODO: place actual submission logic here (API call etc.)
    this.showConfirmModal.set(false);
      this.router.navigate(['/private/end-assessment']);
    // Optionally you might navigate away or show a toast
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
