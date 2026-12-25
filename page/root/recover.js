// An old page from the browser's memory asks for files that the site doesn't have any more. Then the page is asked for again, once.
addEventListener('error', event => {
    if (event.target !== window && navigator.onLine && !sessionStorage.getItem('recovered')) {
        sessionStorage.setItem('recovered', '1');
        location.reload();
    }
}, true);
addEventListener('load', () => setTimeout(() => {
    if (document.getElementById('app').childElementCount > 0) {
        sessionStorage.removeItem('recovered');
    }
}, 3000));
