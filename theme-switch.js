/* ============================================================
   亮暗切换按钮（新版）
   ------------------------------------------------------------
   · 旧按钮、旧样式和旧主题逻辑全部保留，本文件不删除、不改写它们。
   · 本文件排在所有页面脚本之后加载；真正替换放到 window.load 之后。
   · 旧按钮仍是主题状态与交互的唯一入口：新外观点击时触发旧按钮的
     click，因此原来的本地存储、链接主题同步、跨标签页同步、
     View Transitions / 色块波纹都照旧工作。
   · 新外观完全由 CSS 绘制，按钮本体不保留任何子标签或文字。
   ============================================================ */
(function () {
  'use strict';

  const SELECTOR = '#themeToggle';

  const enhance = () => {
    const root = document.documentElement;
    const buttons = document.querySelectorAll(SELECTOR);
    if (!buttons.length) return;

    const sync = (button) => {
      button.classList.toggle('active', root.getAttribute('data-theme') === 'dark');
    };

    buttons.forEach((button) => {
      if (button.classList.contains('theme-switch')) return;

      // 只替换外观：按钮本体、id、事件和 aria 继续由旧版维护。
      button.classList.add('theme-switch');
      button.textContent = '';
      sync(button);

      // 旧版的 paint() 每次都会把 emoji 写回 textContent；清掉它，
      // 让按钮始终保持“单标签”（只剩 ::before / ::after）。
      if (typeof MutationObserver === 'function') {
        const clearText = new MutationObserver(() => {
          if (button.textContent !== '') button.textContent = '';
        });
        clearText.observe(button, { childList: true, characterData: true, subtree: true });
      }
    });

    // 主题也可能由 ?theme=、系统偏好、其他标签页或旧按钮改变；
    // 监听根节点，让新外观始终跟上。
    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => buttons.forEach(sync));
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    }
  };

  if (document.readyState === 'complete') enhance();
  else window.addEventListener('load', enhance, { once: true });
})();
