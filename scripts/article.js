/* ========================================
   ЛОГИКА ДЛЯ СТРАНИЦ СТАТЕЙ
   ======================================== */

// ===== ХЕЛПЕР: ПОЗИЦИЯ С ПРИОРИТЕТОМ КРАЁВ =====
function getEdgeBiasedX(edgeChance = 0.7, margin = 5) {
    // edgeChance — вероятность попасть на края (0.7 = 70%)
    // margin — отступ от самого края экрана (в vw)
    
    if (Math.random() < edgeChance) {
        // Края
        return Math.random() < 0.5 
            ? margin + Math.random() * 28              // левая треть (5-33%)
            : 67 + Math.random() * (28 - margin);     // правая треть (67-95%)
    } else {
        // Центр
        return 33 + Math.random() * 34;               // центр (33-67%)
    }
}

// Глобальные переменные для хранения элементов
let articleConfig = null;
let bookmarkElements = [];
let subBookmarkElements = [];
let guideItemElements = [];
let guideSubItemElements = [];
let contentElements = [];

// ===== ИНИЦИАЛИЗАЦИЯ СТАТЬИ =====
function initArticle(config) {
    articleConfig = config;
    
    // Генерируем компоненты
    generateHeader(config);
    generateTabs(config);
    generateBookmarks(config);
    generateGuide(config);
    
    // Инициализируем после небольшой задержки (ждём загрузки компонентов)
    setTimeout(() => {
        initBookmarkLogic();
        initGuideLogic();
        updateContentHeight();
        
        // Вызываем callback если есть
        if (config.onReady && typeof config.onReady === 'function') {
            config.onReady();
        }
    }, 100);
}

// ===== ГЕНЕРАЦИЯ ШАПКИ =====
function generateHeader(config) {
    const headerContainer = document.getElementById('header-container');
    if (!headerContainer) return;
    
    headerContainer.innerHTML = `
        <header>
            <a href="${config.backLink || 'encyclopedia.html'}" class="back-link">
                <i class="fa-solid fa-arrow-left"></i>
            </a>
            <p class="site-title">Куб: Великий Тролль</p>
            <div class="page-title-bar">
                <h1 id="article-title">${config.sectionTitle || 'СТАТЬЯ'}</h1>
            </div>
        </header>
    `;
}

// ===== ГЕНЕРАЦИЯ ВЕРХНИХ ВКЛАДОК =====
function generateTabs(config) {
    const tabsContainer = document.getElementById('tabs-container');
    if (!tabsContainer || !config.tabs) return;
    
    let tabsHTML = '<nav class="main-tabs">';
    
    config.tabs.forEach(tab => {
        const activeClass = tab.active ? ' active' : '';
        tabsHTML += `<a href="${tab.href}" class="main-tab${activeClass}">${tab.name}</a>`;
    });
    
    tabsHTML += '</nav>';
    tabsContainer.innerHTML = tabsHTML;
}

// ===== ГЕНЕРАЦИЯ БОКОВЫХ ЗАКЛАДОК =====
function generateBookmarks(config) {
    const bookmarksContainer = document.getElementById('bookmarks-container');
    if (!bookmarksContainer || !config.bookmarks) return;
    
    let html = '<div class="side-bookmarks">';
    
    config.bookmarks.forEach(bookmark => {
        const mainClass = bookmark.isMain ? ' main-bookmark' : '';
        const activeClass = bookmark.isMain ? ' active' : '';
        const hasChildren = bookmark.children && bookmark.children.length > 0;
        const dataChildren = hasChildren ? ' data-has-children="true"' : '';
        
        if (hasChildren) {
            html += `<div class="bookmark-group">`;
            html += `<button class="bookmark${mainClass}${activeClass}" data-sub="${bookmark.id}"${dataChildren}>${bookmark.label}</button>`;
            html += `<div class="sub-bookmarks" id="sub-${bookmark.id}">`;
            
            bookmark.children.forEach(child => {
                html += `<button class="sub-bookmark" data-sub="${child.id}">${child.label}</button>`;
            });
            
            html += `</div></div>`;
        } else {
            html += `<button class="bookmark${mainClass}${activeClass}" data-sub="${bookmark.id}">${bookmark.label}</button>`;
        }
    });
    
    html += '</div>';
    bookmarksContainer.innerHTML = html;
}

// ===== ГЕНЕРАЦИЯ ПУТЕВОДИТЕЛЯ (МОБИЛЬНОЕ МЕНЮ) =====
function generateGuide(config) {
    const guideContainer = document.getElementById('guide-container');
    if (!guideContainer || !config.bookmarks) return;
    
    let html = `
        <button class="guide-toggle" id="guideToggle">
            <i class="fa-solid fa-chevron-right"></i>
        </button>
        <div class="guide-menu" id="guideMenu">
            <button class="guide-close" id="guideClose">
                <i class="fa-solid fa-chevron-left"></i>
            </button>
            <h3>${config.guideTitle || 'Навигация'}</h3>
    `;
    
    config.bookmarks.forEach(bookmark => {
        const hasChildren = bookmark.children && bookmark.children.length > 0;
        const activeClass = bookmark.isMain ? ' active' : '';
        
        if (hasChildren) {
            html += `<button class="guide-item has-children${activeClass}" data-sub="${bookmark.id}" data-has-children="true">${bookmark.label.replace(/\n/g, ' ')}</button>`;
            html += `<div class="guide-sub-container" id="guide-sub-${bookmark.id}">`;
            
            html += `<button class="guide-sub-item" data-sub="${bookmark.id}">Общее</button>`;
            
            bookmark.children.forEach(child => {
                html += `<button class="guide-sub-item" data-sub="${child.id}">${child.label.replace(/\n/g, ' ')}</button>`;
            });
            
            html += `</div>`;
        } else {
            html += `<button class="guide-item${activeClass}" data-sub="${bookmark.id}">${bookmark.label.replace(/\n/g, ' ')}</button>`;
        }
    });
    
    html += '</div>';
    guideContainer.innerHTML = html;
}

// ===== ЛОГИКА ЗАКЛАДОК =====
function initBookmarkLogic() {
    bookmarkElements = document.querySelectorAll('.bookmark');
    subBookmarkElements = document.querySelectorAll('.sub-bookmark');
    contentElements = document.querySelectorAll('.tab-content');
    
    // Основные закладки
    bookmarkElements.forEach(bookmark => {
        bookmark.addEventListener('click', () => {
            const targetId = bookmark.dataset.sub;
            const hasChildren = bookmark.dataset.hasChildren === 'true';
            
            showContent(targetId);
            updateBookmarks(targetId);
            
if (hasChildren) {
    // Если уже открыта — закрываем, иначе открываем
    const group = bookmark.closest('.bookmark-group');
    const subContainer = group?.querySelector('.sub-bookmarks');
    const isCurrentlyOpen = subContainer?.classList.contains('visible');
    
    // Убираем expanded у всех закладок
    bookmarkElements.forEach(b => b.classList.remove('expanded'));
    
    // Закрываем все
    closeAllSubBookmarks();
    
    // Если была закрыта — открываем
    if (!isCurrentlyOpen) {
        toggleSubBookmarks(bookmark, true);
        // Добавляем expanded для стрелки
        bookmark.classList.add('expanded');
    }
} else {
    // Убираем expanded у всех
    bookmarkElements.forEach(b => b.classList.remove('expanded'));
    closeAllSubBookmarks();
}
            
            setTimeout(updateContentHeight, 450);
        });
    });
    
    // Под-закладки
    subBookmarkElements.forEach(subBookmark => {
        subBookmark.addEventListener('click', () => {
            const targetId = subBookmark.dataset.sub;
            
            showContent(targetId);
            updateSubBookmarks(targetId);
        });
    });
}

// ===== ЛОГИКА ПУТЕВОДИТЕЛЯ =====
function initGuideLogic() {
    const guideToggle = document.getElementById('guideToggle');
    const guideMenu = document.getElementById('guideMenu');
    const guideClose = document.getElementById('guideClose');
    
    if (!guideToggle || !guideMenu) return;
    
    guideItemElements = document.querySelectorAll('.guide-item');
    guideSubItemElements = document.querySelectorAll('.guide-sub-item');
    
    function toggleGuide(open) {
        guideToggle.classList.toggle('active', open);
        guideMenu.classList.toggle('active', open);
    }
    
    guideToggle.addEventListener('click', () => toggleGuide(true));
    if (guideClose) {
        guideClose.addEventListener('click', () => toggleGuide(false));
    }
    
    // Пункты путеводителя
    guideItemElements.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.dataset.sub;
            const hasChildren = item.dataset.hasChildren === 'true';
            
            showContent(targetId);
            updateBookmarks(targetId);
            
            if (hasChildren) {
                const subContainer = document.getElementById(`guide-sub-${targetId}`);
                const isCurrentlyExpanded = item.classList.contains('expanded');
                
                // Сбрасываем все
                guideItemElements.forEach(i => i.classList.remove('expanded'));
                document.querySelectorAll('.guide-sub-container').forEach(c => c.classList.remove('visible'));
                
                // Если был закрыт — открываем
                if (!isCurrentlyExpanded) {
                    item.classList.add('expanded');
                    if (subContainer) {
                        subContainer.classList.add('visible');
                    }
                    toggleSubBookmarks(document.querySelector(`.bookmark[data-sub="${targetId}"]`), true);
                } else {
                    closeAllSubBookmarks();
                }
                
                // Обновляем активность
                guideItemElements.forEach(i => i.classList.remove('active'));
                guideSubItemElements.forEach(si => si.classList.remove('active'));
                item.classList.add('active');
            } else {
                guideItemElements.forEach(i => i.classList.remove('active', 'expanded'));
                guideSubItemElements.forEach(si => si.classList.remove('active'));
                document.querySelectorAll('.guide-sub-container').forEach(c => c.classList.remove('visible'));
                item.classList.add('active');
                closeAllSubBookmarks();
                toggleGuide(false);
            }
            
            setTimeout(updateContentHeight, 450);
        });
    });
    
    // Под-пункты путеводителя
    guideSubItemElements.forEach(subItem => {
        subItem.addEventListener('click', () => {
            const targetId = subItem.dataset.sub;
            
            guideSubItemElements.forEach(si => si.classList.remove('active'));
            subItem.classList.add('active');
            
            showContent(targetId);
            updateSubBookmarks(targetId);
            toggleGuide(false);
        });
    });
}

// ===== ПЕРЕСЧЁТ ВЫСОТЫ КОНТЕНТА =====
function updateContentHeight() {
    const contentWrapper = document.querySelector('.content-wrapper');
    const sideBookmarks = document.querySelector('.side-bookmarks');
    
    if (!contentWrapper || !sideBookmarks) return;
    
    const bookmarksStyle = window.getComputedStyle(sideBookmarks);
    if (bookmarksStyle.display === 'none') return;
    
    // Небольшая задержка чтобы анимация раскрытия завершилась
    requestAnimationFrame(() => {
        // Считаем реальную высоту закладок
        let bookmarksHeight = 0;
        
        // Проходим по всем прямым детям side-bookmarks
        const children = sideBookmarks.children;
        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            
            if (child.classList.contains('bookmark-group')) {
                // Для группы считаем закладку + видимые под-закладки
                const bookmark = child.querySelector('.bookmark');
                const subBookmarks = child.querySelector('.sub-bookmarks');
                
                if (bookmark) {
                    bookmarksHeight += bookmark.offsetHeight + 10; // + gap
                }
                
                if (subBookmarks && subBookmarks.classList.contains('visible')) {
                    bookmarksHeight += subBookmarks.scrollHeight + 5;
                }
            } else if (child.classList.contains('bookmark')) {
                bookmarksHeight += child.offsetHeight + 10; // + gap
            }
        }
        
        // Высота активного контента
        const activeContent = document.querySelector('.tab-content.active');
        const contentHeight = activeContent ? activeContent.scrollHeight : 0;
        
        // Отступы
        const padding = 100;
        const minHeight = 400;
        
        // Выбираем максимум
        const newHeight = Math.max(bookmarksHeight + padding, contentHeight + padding, minHeight);
        
        contentWrapper.style.minHeight = newHeight + 'px';
    });
}

// ===== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====

function showContent(targetId) {
    contentElements.forEach(c => c.classList.remove('active'));
    const target = document.getElementById(targetId);
    if (target) target.classList.add('active');
}

function updateBookmarks(targetId) {
    bookmarkElements.forEach(b => b.classList.remove('active'));
    subBookmarkElements.forEach(sb => sb.classList.remove('active'));
    
    const mainBookmark = document.querySelector(`.bookmark[data-sub="${targetId}"]`);
    if (mainBookmark) {
        mainBookmark.classList.add('active');
    }
}

function updateSubBookmarks(targetId) {
    subBookmarkElements.forEach(sb => sb.classList.remove('active'));
    
    const subBookmark = document.querySelector(`.sub-bookmark[data-sub="${targetId}"]`);
    if (subBookmark) {
        subBookmark.classList.add('active');
        
        const parentGroup = subBookmark.closest('.bookmark-group');
        if (parentGroup) {
            const parentBookmark = parentGroup.querySelector('.bookmark');
            if (parentBookmark) {
                bookmarkElements.forEach(b => b.classList.remove('active'));
                parentBookmark.classList.add('active');
            }
        }
    }
    
    guideSubItemElements.forEach(si => si.classList.remove('active'));
    const guideSubItem = document.querySelector(`.guide-sub-item[data-sub="${targetId}"]`);
    if (guideSubItem) guideSubItem.classList.add('active');
}

function toggleSubBookmarks(bookmark, show) {
    if (!bookmark) return;
    
    const group = bookmark.closest('.bookmark-group');
    if (group) {
        const subContainer = group.querySelector('.sub-bookmarks');
        if (subContainer) {
            subContainer.classList.toggle('visible', show);
        }
    }
}

function closeAllSubBookmarks() {
    document.querySelectorAll('.sub-bookmarks').forEach(sb => {
        sb.classList.remove('visible');
    });
}

window.addEventListener('resize', () => {
    setTimeout(updateContentHeight, 100);
});