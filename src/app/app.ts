import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, moveItemInArray, transferArrayItem, DragDropModule } from '@angular/cdk/drag-drop';
import { getLeaderboard, saveNewScore, ScoreEntry } from './scoreManager';

interface Student {
  id: string;
  name: string;
  type: string;
  cssId: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  templateUrl: './app.html', 
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  currentScreen: 'menu' | 'levels' | 'playing' | 'leaderboard' = 'menu';
  currentLevelId: number = 1;
  unlockedLevel: number = 1;
  totalScore: number = 0;
  isPaused: boolean = false;
  showBadge: boolean = false;
  isCompleting: boolean = false; 
  topScores: ScoreEntry[] = [];

  // --- States για τα UI Modals (Αντί για alert) ---
  showSuccessModal: boolean = false;
  showFailModal: boolean = false;
  failReason: string = '';

  timeLeft: number = 60;
  timerInterval: any;
  cohesionScore: number = 50;
  feedbackMessage: string = 'Η τάξη είναι άδεια... Πιάσε τους μαθητές!';
  
  inventory: Student[] = [];
  desks = {
    frontLeft: [] as Student[], windowFront: [] as Student[],
    midLeft: [] as Student[], midCenter: [] as Student[], windowMid: [] as Student[],
    backLeft: [] as Student[], backCenter: [] as Student[], windowBack: [] as Student[]
  };

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {}

  startGame(levelId: number) {
    this.currentLevelId = levelId;
    this.currentScreen = 'playing';
    this.isPaused = false;
    this.isCompleting = false;
    this.showSuccessModal = false;
    this.showFailModal = false;
    this.setupLevel(levelId);
    this.startTimer();
  }

  togglePause() { if (this.currentScreen === 'playing') this.isPaused = !this.isPaused; }
  
  goToLeaderboard() { 
    this.topScores = getLeaderboard();
    this.currentScreen = 'leaderboard'; 
    this.stopTimer(); 
  }
  
  goToMenu() { this.currentScreen = 'menu'; this.stopTimer(); }

  startTimer() {
    this.stopTimer();
    this.timerInterval = window.setInterval(() => {
      // Το χρονόμετρο τρέχει ΜΟΝΟ αν δεν είναι παγωμένο, δεν ολοκληρώνεται η πίστα και ΔΕΝ δείχνει modals
      if (!this.isPaused && !this.isCompleting && !this.showSuccessModal && !this.showFailModal && this.timeLeft > 0) {
        this.timeLeft--;
        this.cdr.detectChanges();
      } else if (this.timeLeft === 0 && !this.isCompleting && !this.showFailModal) {
        this.handleLevelFail('Τέλος Χρόνου! Η τάξη βγήκε εκτός ελέγχου.');
        this.cdr.detectChanges();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      window.clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // --- Λογική Επιτυχίας (Χωρίς Alert) ---
  handleLevelComplete() {
    this.stopTimer();
    const earnedPoints = this.cohesionScore * 10 + this.timeLeft * 5;
    this.totalScore += earnedPoints;
    
    if (this.currentLevelId < 10 && this.currentLevelId === this.unlockedLevel) {
      this.unlockedLevel++;
    }
    
    this.showSuccessModal = true;
    this.cdr.detectChanges();
  }

  nextLevelFromModal() {
    this.showSuccessModal = false;
    
    if (this.currentLevelId === 10) {
      // ΤΕΡΜΑΤΙΣΜΟΣ ΠΑΙΧΝΙΔΙΟΥ
      const playerName = prompt(`Συγχαρητήρια! Τερμάτισες την εκπαίδευση με ${this.totalScore} πόντους!\nΓράψε το όνομά σου για την κατάταξη:`) || "Άγνωστος Δάσκαλος";
      saveNewScore(playerName, this.totalScore, new Date().toLocaleDateString('el-GR'));
      this.goToLeaderboard(); 
    } else {
      this.currentScreen = 'levels';
    }
    this.cdr.detectChanges();
  }

  // --- Λογική Αποτυχίας (Χωρίς Alert) ---
  handleLevelFail(reason: string) {
    this.stopTimer();
    this.failReason = reason;
    this.showFailModal = true;
    this.cdr.detectChanges();
  }

  resetFromFailModal() {
    this.showFailModal = false;
    this.currentScreen = 'levels';
    this.cdr.detectChanges();
  }

  // --- Απονομή Μεταλλίων ---
  getBadge(index: number): string {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return '🏅';
  }

  setupLevel(levelId: number) {
    this.cohesionScore = 50;
    this.timeLeft = 60;
    this.feedbackMessage = 'Τακτοποίησε τους μαθητές!';
    this.isCompleting = false;
    this.resetDesks();

    const s_george = { id: '1', name: 'Γιώργος (ΔΕΠΥ)', type: 'adhd', cssId: 'george' };
    const s_anna = { id: '2', name: 'Άννα (Δυσλεξία)', type: 'dyslexia', cssId: 'anna' };
    const s_nick = { id: '3', name: 'Νίκος (ΔΑΦ)', type: 'asd', cssId: 'george' }; 
    const s_maria = { id: '4', name: 'Μαρία (Όραση)', type: 'vision', cssId: 'anna' }; 
    const s_eleni = { id: '5', name: 'Ελένη (Αμαξίδιο)', type: 'mobility', cssId: 'anna' }; 
    const s_dimitris = { id: '6', name: 'Δημήτρης (Διαγωγή)', type: 'behavior', cssId: 'george' }; 

    if (levelId === 1) this.inventory = [s_george];
    else if (levelId === 2) this.inventory = [s_anna];
    else if (levelId === 3) this.inventory = [s_george, s_anna];
    else if (levelId === 4) this.inventory = [s_nick];
    else if (levelId === 5) this.inventory = [s_george, s_nick];
    else if (levelId === 6) this.inventory = [s_maria, s_anna];
    else if (levelId === 7) this.inventory = [s_george, s_anna, s_maria];
    else if (levelId === 8) this.inventory = [s_george, s_anna, s_maria, s_dimitris]; 
    else if (levelId === 9) this.inventory = [s_george, s_anna, s_maria, s_nick, s_eleni]; 
    else if (levelId === 10) this.inventory = [s_george, s_anna, s_nick, s_maria, s_eleni, s_dimitris]; 
  }

  resetDesks() {
    this.desks = {
      frontLeft: [], windowFront: [],
      midLeft: [], midCenter: [], windowMid: [],
      backLeft: [], backCenter: [], windowBack: []
    };
  }

  drop(event: CdkDragDrop<Student[]>) {
    if (this.isPaused || this.isCompleting) return;

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      if (event.container.id !== 'inventoryList' && event.container.data.length >= 1) return;
      transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
      this.evaluateClassroom();
    }
  }

  evaluateClassroom() {
    if (this.isCompleting) return;

    let score = 50;
    let messages: string[] = [];

    const totalStudents = Object.values(this.desks).reduce((acc, curr) => acc + curr.length, 0) + this.inventory.length;
    const pointsPerStudent = 50 / totalStudents; 

    const getDesk = (type: string) => Object.keys(this.desks).find(key => this.desks[key as keyof typeof this.desks].some(s => s.type === type));

    const georgeDesk = getDesk('adhd');
    const annaDesk = getDesk('dyslexia');
    const nickDesk = getDesk('asd');
    const mariaDesk = getDesk('vision');
    const eleniDesk = getDesk('mobility');
    const dimitrisDesk = getDesk('behavior');

    // Γιώργος
    if (georgeDesk) {
      if (georgeDesk.includes('window')) {
        score -= 20; messages.push("Ο Γιώργος αφαιρείται στο παράθυρο.");
      } else if (georgeDesk === 'frontLeft' || georgeDesk === 'midLeft' || georgeDesk === 'midCenter') {
        score += pointsPerStudent;
      } else {
        messages.push("Ο Γιώργος είναι πολύ πίσω.");
      }
    }

    // Άννα
    if (annaDesk) {
      if (annaDesk.includes('back')) {
        score -= 20; messages.push("Η Άννα δυσκολεύεται να δει από πίσω.");
      } else {
        score += pointsPerStudent;
      }
    }

    // Νίκος
    if (nickDesk) {
      if (nickDesk.includes('window') || nickDesk.includes('front')) {
        score -= 20; messages.push("Ο Νίκος έχει υπερδιέγερση.");
      } else {
        score += pointsPerStudent;
      }
    }

    // Μαρία
    if (mariaDesk) {
      if (mariaDesk !== 'frontLeft' && mariaDesk !== 'midCenter' && mariaDesk !== 'windowFront') {
        score -= 30; messages.push("Η Μαρία δεν βλέπει τον πίνακα!");
      } else {
        score += pointsPerStudent;
      }
    }

    // Ελένη
    if (eleniDesk) {
      if (eleniDesk === 'frontLeft' || eleniDesk === 'midLeft' || eleniDesk === 'backLeft') {
        score += pointsPerStudent;
      } else {
        score -= 30; messages.push("Το αμαξίδιο της Ελένης μπλοκάρει τον διάδρομο.");
      }
    }

    // Δημήτρης
    if (dimitrisDesk) {
      if (dimitrisDesk.includes('back')) {
        score -= 20; messages.push("Ο Δημήτρης χρειάζεται στενή επιτήρηση μπροστά.");
      } else if (georgeDesk && (georgeDesk === 'midLeft' && dimitrisDesk === 'frontLeft' || georgeDesk === 'midCenter' && dimitrisDesk === 'windowFront')) {
        score -= 30; messages.push("Ο Γιώργος και ο Δημήτρης κάνουν φασαρία μαζί!");
      } else {
        score += pointsPerStudent;
      }
    }

    if (this.inventory.length > 0) {
      score = 30;
      messages = ["Τοποθέτησε όλους τους μαθητές!"];
    }

    if (score < 10) score = 10;
    if (score > 98) score = 100;

    this.cohesionScore = score;
    this.feedbackMessage = messages.length > 0 ? messages.join(" | ") : "Άψογη δυναμική τάξης!";

    if (this.cohesionScore === 100 && !this.isCompleting) {
      this.isCompleting = true;
      this.feedbackMessage = "Τέλεια! Ετοιμάσου για το επόμενο...";
      setTimeout(() => {
        this.handleLevelComplete();
      }, 1500); 
    }
  }

  getBarColor() {
    if (this.cohesionScore < 40) return '#ff3f34';
    if (this.cohesionScore < 80) return '#ffa801';
    return '#0be881';
  }
  
  getLevelsArray() { return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; }
}