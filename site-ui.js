(() => {
    const dialogs = new Map();
    document.querySelectorAll('.modal-overlay').forEach(dialog => {
        dialogs.set(`#${dialog.id}`, dialog);
    });
    let activeDialog = null;
    let returnFocus = null;

    function hideDialog() {
        activeDialog.classList.remove('open');
        activeDialog.removeAttribute('role');
        activeDialog.removeAttribute('aria-modal');
        activeDialog = null;
    }

    function closeDialog() {
        const dialogHash = `#${activeDialog.id}`;
        hideDialog();
        if (location.hash === dialogHash) {
            history.replaceState(history.state, '', location.pathname + location.search);
        }
        if (returnFocus) returnFocus.focus({ preventScroll: true });
        returnFocus = null;
    }

    function openDialog(dialog) {
        if (dialog === activeDialog) return;
        if (activeDialog) hideDialog();
        else returnFocus = document.activeElement;
        activeDialog = dialog;
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-modal', 'true');
        dialog.classList.add('open');
        dialog.querySelector('.modal-close').focus({ preventScroll: true });
    }

    function syncHash() {
        const dialog = dialogs.get(location.hash);
        if (dialog) openDialog(dialog);
        else if (activeDialog) closeDialog();
    }

    document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (activeDialog && (event.target === activeDialog || link === activeDialog.querySelector('.modal-close'))) {
            event.preventDefault();
            closeDialog();
        } else if (link && dialogs.has(link.getAttribute('href'))) {
            event.preventDefault();
            openDialog(dialogs.get(link.getAttribute('href')));
        }
    });

    document.addEventListener('keydown', event => {
        if (!activeDialog) return;
        if (event.key === 'Escape') {
            closeDialog();
        } else if (event.key === 'Tab') {
            const links = activeDialog.querySelectorAll('a[href]');
            const first = links[0];
            const last = links[links.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    addEventListener('hashchange', syncHash);
    dialogs.forEach(dialog => dialog.classList.add('enhanced'));
    syncHash();
})();
