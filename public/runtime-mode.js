async function updateLocalModeCopy() {
    try {
        const response = await fetch('/runtime-config', { cache: 'no-store' });
        if (!response.ok) return;

        const config = await response.json();
        if (config.demoMode) return;

        document.querySelectorAll('[data-local-text]').forEach((element) => {
            element.textContent = element.dataset.localText;
        });
    } catch {
        // Keep the safe public-demo wording if the mode endpoint is unavailable.
    }
}

updateLocalModeCopy();
