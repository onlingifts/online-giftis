(() => {
  'use strict';
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.og-store-bottom a[href="#ogStoreCategories"]');
    if (!link) return;
    const categories = document.getElementById('ogStoreCategories');
    if (!categories) return;
    event.preventDefault();
    let dialog = document.getElementById('homeCategoryDrawer') || document.getElementById('ogMobileCategoryDialog');
    if (!dialog) {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = '/assets/og-ar-redesign/storefront.css?v=20261212-mobile-categories';
      document.head.append(style);
      dialog = document.createElement('dialog');
      dialog.id = 'ogMobileCategoryDialog';
      dialog.setAttribute('aria-label', 'الأقسام');
      dialog.innerHTML = '<form method="dialog"><strong>الأقسام</strong><button autofocus aria-label="إغلاق الأقسام">×</button></form>';
      const links = document.createElement('nav');
      links.setAttribute('aria-label', 'تصنيفات المتجر');
      for (const item of categories.querySelectorAll('a')) links.append(item.cloneNode(true));
      dialog.append(links);
      document.body.append(dialog);
    }
    if (!dialog.open) dialog.showModal();
  });
})();
