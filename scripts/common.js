// ========================================
// ОБЩИЕ СКРИПТЫ САЙТА
// ========================================

// ===== КОНФИГУРАЦИЯ СТРАНИЦ И ВКЛАДОК =====
const PAGES_CONFIG = {
    'world-universe.html': {
        branch: 'universe',
        tabs: [
            { id: 'main', title: 'Вселенная' },
            { id: 'main', title: 'Величайшие существа' },
          { id: 'main', title: 'Тролли' } 
            // Добавляй новые вкладки сюда
        ]
    },
    'world-cube.html': {
        branch: 'cube',
        tabs: [
            { id: 'main', title: 'Куб' },
            { id: 'main', title: 'Луны' },
            { id: 'main', title: 'Движение' },
            { id: 'main', title: 'Время' }
        ]
    },
    'world-dimensions.html': {
        branch: 'dimensions',
        tabs: [
            { id: 'main', title: 'Измерения' },
            { id: 'main', title: 'Нематериальные' },
            { id: 'main', title: 'Материальные' },
            { id: 'main', title: 'Сокрытые' }
        ]
    },
    'world-death.html': {
        branch: 'death',
        tabs: [
            { id: 'main', title: 'Смерть' },
            { id: 'main', title: 'Межфлёрье' },
            { id: 'main', title: 'Демоны' },
            { id: 'main', title: 'Апокалипсис' },
            { id: 'main', title: 'Некромантия' }
        ]
    },
    'world-gods.html': {
        branch: 'gods',
        tabs: [
            { id: 'main', title: 'Боги' },
            { id: 'religiousness', title: 'Религиозность' },
            { id: 'pantheon', title: 'Пантеон Восьмерых' }
        ]
    },
    'world-dragons.html': {
        branch: 'dragons',
        tabs: [
            { id: 'main', title: 'Драконы' },
            { id: 'main', title: 'Высшие' },
            { id: 'main', title: 'Низшие' }
        ]
    },
    'world-magic.html': {
        branch: 'magic',
        tabs: [
            { id: 'main', title: 'Каменная' },
            { id: 'main', title: 'Природная' },
            { id: 'main', title: 'Магия Куба' },
            { id: 'main', title: 'Волшебство' },
            { id: 'main', title: 'Божественная' },
            { id: 'main', title: 'Приспособления' }

        ]
    }
};

// ===== ЗАГРУЗКА КОМПОНЕНТОВ =====
async function loadComponent(file, containerId) {
    try {
        const response = await fetch(file);
        const html = await response.text();
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = html;
        }
    } catch (error) {
        console.error('Ошибка загрузки:', error);
    }
}

// ===== ИНИЦИАЛИЗАЦИЯ СТРАНИЦЫ =====
async function initPage(components = {}) {
    const promises = [];
    
    if (components.header) {
        promises.push(loadComponent(components.header, 'header-container'));
    }
    if (components.menu !== false) {
        promises.push(loadComponent('includes/menu.html', 'menu-container'));
    }
    if (components.footer !== false) {
        promises.push(loadComponent('includes/footer.html', 'footer-container'));
    }
    
    await Promise.all(promises);
    
    // Инициализация меню после загрузки
    initMenu();
    
    if (components.onReady && typeof components.onReady === 'function') {
        components.onReady();
    }
}

// ========================================
// СИСТЕМА МЕНЮ
// ========================================

// ===== ОСНОВНОЕ МЕНЮ =====
function initMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sideMenu = document.getElementById('sideMenu');
    const menuClose = document.getElementById('menuClose');
    const menuOverlay = document.getElementById('menuOverlay');

    if (!menuToggle || !sideMenu || !menuClose || !menuOverlay) {
        console.error('Элементы меню не найдены!');
        return;
    }

    function toggleMenu(open) {
        sideMenu.classList.toggle('active', open);
        menuOverlay.classList.toggle('active', open);
    }

    menuToggle.addEventListener('click', () => toggleMenu(true));
    menuClose.addEventListener('click', () => toggleMenu(false));
    menuOverlay.addEventListener('click', () => toggleMenu(false));

    // Генерация вкладок для ВСЕХ страниц из конфига
    generateAllPageTabs();
    
    // Инициализация раскладных веток
    initBranches();
    
    // Подсветка текущей страницы
    highlightCurrentPage();
    
    // Слушаем изменение hash
    window.addEventListener('hashchange', handleHashChange);
}

// ===== ГЕНЕРАЦИЯ ВКЛАДОК ДЛЯ ВСЕХ СТРАНИЦ =====
function generateAllPageTabs() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    // Проходим по всем страницам в конфиге
    Object.keys(PAGES_CONFIG).forEach(pageName => {
        const config = PAGES_CONFIG[pageName];
        const branchContent = document.getElementById('branch-' + config.branch);
        
        if (!branchContent) return;
        
        // Очищаем контейнер
        branchContent.innerHTML = '';
        
        // Если вкладок нет или только одна — прячем
        if (!config.tabs || config.tabs.length <= 1) {
            const arrow = document.querySelector(`[data-branch="${config.branch}"]`);
            const parentItem = arrow?.closest('.has-submenu');
            if (arrow) arrow.style.display = 'none';
            if (parentItem) parentItem.classList.remove('has-submenu');
            return;
        }
        
        // Генерируем ссылки на вкладки
        config.tabs.forEach(tab => {
            const link = document.createElement('a');
            link.href = pageName + '#' + tab.id;
            link.className = 'menu-leaf-tab';
            link.textContent = tab.title;
            link.dataset.tabId = tab.id;
            link.dataset.page = pageName;
            
            // Если мы на этой странице — клик переключает вкладку без перезагрузки
            if (pageName === currentPath) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    
                    switchToTab(tab.id);
                    history.pushState(null, '', pageName + '#' + tab.id);
                    
                    // Обновляем активность
                    branchContent.querySelectorAll('.menu-leaf-tab').forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                });
            }
            // Иначе — обычный переход по ссылке (браузер сам обработает)
            
            branchContent.appendChild(link);
        });
    });
}

// ===== ПЕРЕКЛЮЧЕНИЕ ВКЛАДКИ НА СТРАНИЦЕ =====
function switchToTab(tabId) {
    // Убираем active со всех вкладок
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Активируем нужную вкладку
    const targetTab = document.getElementById(tabId);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Обновляем боковые закладки (если они есть)
    document.querySelectorAll('.bookmark, .sub-bookmark').forEach(bookmark => {
        bookmark.classList.remove('active');
        if (bookmark.dataset.tab === tabId) {
            bookmark.classList.add('active');
        }
    });
}

// ===== ОБРАБОТКА ИЗМЕНЕНИЯ HASH =====
function handleHashChange() {
    const hash = window.location.hash || '#main';
    const tabId = hash.replace('#', '');
    
    switchToTab(tabId);
    
    // Обновляем активность в меню
    document.querySelectorAll('.menu-leaf-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tabId === tabId) {
            tab.classList.add('active');
        }
    });
}

// ===== РАСКЛАДНЫЕ ВЕТКИ =====
function initBranches() {
    const branchArrows = document.querySelectorAll('.branch-arrow');
    
    branchArrows.forEach(arrow => {
        arrow.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const branchId = arrow.dataset.branch;
            const branchContent = document.getElementById('branch-' + branchId);
            const parentItem = arrow.closest('.has-submenu');
            
            if (branchContent && parentItem) {
                // Находим контейнер для закрытия соседних веток
                const container = arrow.closest('.branch-content') || arrow.closest('.menu-section');
                
                if (container) {
                    // Закрыть другие ветки того же уровня
                    const siblingContainers = container.querySelectorAll(':scope > .menu-branch, :scope > .menu-subbranch');
                    
                    siblingContainers.forEach(sibling => {
                        const siblingArrow = sibling.querySelector(':scope > .has-submenu > .branch-arrow');
                        if (siblingArrow && siblingArrow !== arrow) {
                            const siblingBranch = document.getElementById('branch-' + siblingArrow.dataset.branch);
                            const siblingParent = siblingArrow.closest('.has-submenu');
                            siblingArrow.classList.remove('open');
                            siblingParent?.classList.remove('open');
                            siblingBranch?.classList.remove('open');
                        }
                    });
                }
                
                // Переключить текущую ветку
                arrow.classList.toggle('open');
                parentItem.classList.toggle('open');
                branchContent.classList.toggle('open');
            }
        });
    });
}

// ===== ПОДСВЕТКА ТЕКУЩЕЙ СТРАНИЦЫ =====
function highlightCurrentPage() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const currentHash = window.location.hash || '#main';
    
    // Подсветка основных ссылок
    document.querySelectorAll('.menu-link, .menu-item[href], .menu-leaf').forEach(link => {
        const href = link.getAttribute('href');
        if (!href) return;
        
        const linkPath = href.split('#')[0];
        
        if (linkPath === currentPath) {
            link.classList.add('active');
            openParentBranches(link);
        }
    });
    
    // Подсветка вкладок в меню
    document.querySelectorAll('.menu-leaf-tab').forEach(tab => {
        const tabId = tab.dataset.tabId;
        const tabPage = tab.dataset.page;
        const hashId = currentHash.replace('#', '') || 'main';
        
        if (tabPage === currentPath && tabId === hashId) {
            tab.classList.add('active');
        }
    });
    
    // Активировать вкладку на странице по hash
    if (currentHash && currentHash !== '#') {
        const tabId = currentHash.replace('#', '');
        switchToTab(tabId);
    }
}

// ===== РАСКРЫТЬ РОДИТЕЛЬСКИЕ ВЕТКИ =====
function openParentBranches(element) {
    let parent = element.closest('.branch-content');
    
    while (parent) {
        parent.classList.add('open');
        
        const branchId = parent.id.replace('branch-', '');
        const arrow = document.querySelector(`.branch-arrow[data-branch="${branchId}"]`);
        const parentItem = arrow?.closest('.has-submenu');
        
        if (arrow) arrow.classList.add('open');
        if (parentItem) parentItem.classList.add('open');
        
        parent = parent.parentElement?.closest('.branch-content');
    }
}

// ═══ Загружаем скрипт кости ═══
const diceScript = document.createElement('script');
diceScript.src = 'scripts/dice.js';
document.head.appendChild(diceScript);