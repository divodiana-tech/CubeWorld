// ========================================
// СИСТЕМА МЕНЮ С АВТОГЕНЕРАЦИЕЙ ВКЛАДОК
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

    // Генерация вкладок для текущей страницы
    generatePageTabs();
    
    // Инициализация раскладных веток
    initBranches();
    
    // Подсветка текущей страницы
    highlightCurrentPage();
}

// ===== АВТОМАТИЧЕСКАЯ ГЕНЕРАЦИЯ ВКЛАДОК =====
function generatePageTabs() {
    // Получаем текущую страницу
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    
    // Находим все .tab-content на странице (боковые закладки)
    const tabContents = document.querySelectorAll('.tab-content');
    
    if (tabContents.length === 0) return;
    
    // Собираем информацию о вкладках
    const tabs = [];
    tabContents.forEach(tab => {
        const id = tab.id;
        const h2 = tab.querySelector('h2');
        const title = h2 ? h2.textContent : id;
        
        tabs.push({
            id: id,
            title: title
        });
    });
    
    // Находим соответствующий контейнер в меню
    const menuLeafItem = document.querySelector(`[data-page="${currentPath}"]`);
    
    if (!menuLeafItem) return;
    
    const branchArrow = menuLeafItem.querySelector('.branch-arrow');
    if (!branchArrow) return;
    
    const branchId = branchArrow.dataset.branch;
    const branchContent = document.getElementById('branch-' + branchId);
    
    if (!branchContent) return;
    
    // Генерируем ссылки на вкладки
    branchContent.innerHTML = '';
    
    tabs.forEach(tab => {
        const link = document.createElement('a');
        link.href = currentPath + '#' + tab.id;
        link.className = 'menu-leaf-tab';
        link.textContent = tab.title;
        link.dataset.tabId = tab.id;
        
        // Клик по вкладке в меню
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Переключаем вкладку на странице
            switchToTab(tab.id);
            
            // Обновляем URL
            history.pushState(null, '', currentPath + '#' + tab.id);
            
            // Обновляем активность в меню
            branchContent.querySelectorAll('.menu-leaf-tab').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
        
        branchContent.appendChild(link);
    });
    
    // Если вкладок нет или только одна — прячем стрелку
    if (tabs.length <= 1) {
        branchArrow.style.display = 'none';
        menuLeafItem.classList.remove('has-submenu');
    }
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
    document.querySelectorAll('.menu-link, .menu-item[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (!href) return;
        
        const linkPath = href.split('#')[0];
        
        if (linkPath === currentPath) {
            link.classList.add('active');
            
            // Раскрыть родительские ветки
            openParentBranches(link);
        }
    });
    
    // Подсветка вкладок
    document.querySelectorAll('.menu-leaf-tab').forEach(tab => {
        const href = tab.getAttribute('href');
        if (!href) return;
        
        const linkHash = href.includes('#') ? '#' + href.split('#')[1] : '#main';
        
        if (linkHash === currentHash) {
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
        
        // Идём выше по дереву
        parent = parent.parentElement?.closest('.branch-content');
    }
}

// ===== ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ =====
document.addEventListener('DOMContentLoaded', function() {
    initMenu();
    
    // Слушаем изменение hash (если пользователь нажал назад/вперёд)
    window.addEventListener('hashchange', () => {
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
    });
});