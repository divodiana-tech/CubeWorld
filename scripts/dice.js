/* ═══════════════════════════════════════════════════════════
   МАГИЧЕСКАЯ ИГРАЛЬНАЯ КОСТЬ
   ═══════════════════════════════════════════════════════════ */

// ─── SVG иконки для каждого типа кубика ───
const DICE_TYPES = {
    d4: {
        max: 4,
        name: 'd4',
        svg: `<svg viewBox="0 0 512 512"><path d="M256 30.2L45.87 392.5l94.84 59.27L256 68.63l115.3 383.14 94.83-59.28L256 30.2zm0 110.07l-76.52 254.1L256 347l76.52 47.38L256 140.26z"/></svg>`
    },
    d6: {
        max: 6,
        name: 'd6',
        svg: `<svg viewBox="0 0 512 512"><path d="M255.8 18.5L26.59 115.7V394l229.21 99.5 229.6-99.5V115.7L255.8 18.5zm.2 55l157.5 68.3-157.5 68.4L98.3 141.8l157.7-68.3zm-178 286V168l158 68.6v204l-158-68.6zm197 68.6v-204l158-68.6v204l-158 68.6z"/></svg>`
    },
    d8: {
        max: 8,
        name: 'd8',
        svg: `<svg viewBox="0 0 512 512"><path d="M256 21.22L45.88 251.1 256 490.8l210.1-239.7L256 21.22zm0 43.36l152.7 174.32L256 413.78 103.3 238.9 256 64.58zm0 43.92L136.89 238.9 256 369.62 375.11 238.9 256 108.5z"/></svg>`
    },
    d10: {
        max: 10,
        name: 'd10',
        svg: `<svg viewBox="0 0 512 512"><path d="M255.8 17.58L101.9 123.1l19.5 265.4L255.8 494.4l134.4-105.9 19.5-265.4-153.9-105.52zM256 67.71l98.9 67.79-98.9 99.1-98.9-99.1 98.9-67.79zm-118 97.49l103 103.3v156.2l-89-70.2-14-189.3zm236 0l-14 189.3-89 70.2V268.5l103-103.3z"/></svg>`
    },
    d12: {
        max: 12,
        name: 'd12',
        svg: `<svg viewBox="0 0 512 512"><path d="M256 16L76 101.4l-8.2 147.8L180.9 391l150.2 0 113.1-141.8-8.2-147.8L256 16zm0 41.9l131.1 62.3 6 107.8-82.4 103H201.3l-82.4-103 6-107.8L256 57.9zm0 63.6l-90 42.8-4 72 56.5 70.7h75l56.5-70.7-4-72-90-42.8zm0 38.4l46.2 22-2 37-29 36.2h-30.4l-29-36.2-2-37 46.2-22zM163.3 407L105 467.9l90 28.2 33.4-89.1h-65.1zm185.4 0l-27.6 0 33.4 89.1 90-28.2-58.3-60.9h-37.5z"/></svg>`
    },
    d20: {
        max: 20,
        name: 'd20',
        svg: `<svg viewBox="0 0 512 512"><path d="M256 20.73L43.07 149.4v215.87L256 491.27l212.93-126V149.4L256 20.73zm152.7 138L256 246.16 103.3 158.73 256 69.27l152.7 89.46zm-172.7 115v168.54l-152.93-89.46V184.27L236 273.73zm40 0l152.93-89.46v168.54L283 442.27V273.73z"/></svg>`
    },
    d100: {
        max: 100,
        name: 'd100',
        svg: `<svg viewBox="0 0 512 512"><path d="M256 16C123.45 16 16 123.45 16 256s107.45 240 240 240 240-107.45 240-240S388.55 16 256 16zm0 60c99.41 0 180 80.59 180 180s-80.59 180-180 180S76 355.41 76 256 156.59 76 256 76z"/><text x="256" y="295" text-anchor="middle" font-size="180" font-weight="bold" font-family="serif" fill="currentColor">%</text></svg>`
    }
};

// ─── Веса для выбора кубика ───
const DICE_WEIGHTS = {
    d4: 10,
    d6: 10,
    d8: 10,
    d10: 10,
    d12: 10,
    d20: 35,
    d100: 2
};

// ─── Состояние ───
let currentDice = null;
let currentDiceKey = null;
let isRolling = false;
let rollSound = null;
let toastTimeout = null;

// ═══ ВЫБОР СЛУЧАЙНОГО КУБИКА С ВЕСАМИ ═══
function selectRandomDice() {
    const entries = Object.entries(DICE_WEIGHTS);
    const totalWeight = entries.reduce((sum, [, weight]) => sum + weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const [diceKey, weight] of entries) {
        random -= weight;
        if (random <= 0) {
            return diceKey;
        }
    }
    return 'd20';
}

// ═══ ИНИЦИАЛИЗАЦИЯ КОСТИ ═══
function initDice() {
    const btn = document.getElementById('diceBtn');
    const icon = document.getElementById('diceIcon');
    
    if (!btn || !icon) {
        console.log('Кнопка кости не найдена');
        return;
    }
    
    // Выбираем случайный кубик
    currentDiceKey = selectRandomDice();
    currentDice = DICE_TYPES[currentDiceKey];
    
    // Вставляем SVG
    icon.innerHTML = currentDice.svg;
    icon.className = 'dice-icon dice-' + currentDiceKey;
    
    // Обновляем подсказку
    btn.title = `Бросить ${currentDice.name}!`;
    
    // Настраиваем звук
    setupDiceSound();
    
    // Вешаем обработчик
    btn.addEventListener('click', rollDice);
    
    // Логируем
    if (currentDiceKey === 'd100') {
        console.log(`🎲✨ ЛЕГЕНДАРНЫЙ КУБИК: ${currentDice.name}!`);
    } else {
        console.log(`🎲 Сегодня твой кубик: ${currentDice.name}`);
    }
}

// ═══ НАСТРОЙКА ЗВУКА ═══
function setupDiceSound() {
    // Пробуем загрузить файл
    rollSound = new Audio('assets/sounds/dice-roll.mp3');
    rollSound.volume = 0.4;
    
    // Если файла нет — не страшно, будет синтезированный
    rollSound.addEventListener('error', () => {
        rollSound = null;
    });
}

// ═══ ВОСПРОИЗВЕДЕНИЕ ЗВУКА ═══
function playDiceSound() {
    // Способ 1: Файл
    if (rollSound) {
        rollSound.currentTime = 0;
        rollSound.play().catch(() => {});
        return;
    }
    
    // Способ 2: Синтезированный звук
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        const ctx = new AudioContext();
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        
        oscillator.frequency.setValueAtTime(200, ctx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.15);
    } catch (e) {
        // Ничего страшного
    }
}

// ═══ БРОСОК КОСТИ ═══
function rollDice() {
    if (isRolling) return;
    isRolling = true;
    
    const btn = document.getElementById('diceBtn');
    const icon = document.getElementById('diceIcon');
    
    btn.classList.add('disabled');
    icon.classList.add('rolling');
    
    playDiceSound();
    
    const result = Math.floor(Math.random() * currentDice.max) + 1;
    
    setTimeout(() => {
        showDiceResult(result);
        icon.classList.remove('rolling');
        btn.classList.remove('disabled');
        isRolling = false;
    }, 600);
}

// ═══ ПОКАЗ РЕЗУЛЬТАТА ═══
function showDiceResult(result) {
    const toast = document.getElementById('diceToast');
    const toastIcon = document.getElementById('diceToastIcon');
    const toastType = document.getElementById('diceToastType');
    const toastResult = document.getElementById('diceToastResult');
    
    if (!toast) {
        console.log('Toast не найден');
        return;
    }
    
    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }
    
    // Заполняем данные
    toastIcon.innerHTML = currentDice.svg;
    toastType.textContent = currentDice.name;
    toastResult.textContent = result;
    
    // Сбрасываем классы
    toastResult.classList.remove('crit-success', 'crit-fail');
    toast.className = 'dice-toast toast-' + currentDiceKey;
    
    // Проверяем на крит
    if (result === currentDice.max) {
        toastResult.classList.add('crit-success');
    } else if (result === 1) {
        toastResult.classList.add('crit-fail');
    }
    
    // Показываем
    toast.classList.add('visible');
    
    // Прячем через 3 секунды
    toastTimeout = setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => {
            toast.classList.remove('visible', 'hiding');
        }, 400);
    }, 3000);
}

// ═══ ИНТЕГРАЦИЯ С СИСТЕМОЙ ЗАГРУЗКИ ═══
// Переопределяем initPage чтобы инициализировать кость после загрузки футера
if (typeof initPage === 'function') {
    const originalInitPage = initPage;
    initPage = async function(components) {
        await originalInitPage(components);
        initDice();
    };
} else {
    // Fallback если initPage не найден
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(initDice, 500);
    });
}