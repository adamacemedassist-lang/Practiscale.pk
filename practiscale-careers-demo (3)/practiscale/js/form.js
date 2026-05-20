// =========================================================
// PRACTISCALE — Application Form Logic
// =========================================================

(() => {
    'use strict';

    const form = document.getElementById('apply-form');
    if (!form) return;

    // ---- Pre-fill role from URL (?role=closer) ----
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam) {
        const roleSelect = document.getElementById('role');
        if (roleSelect) roleSelect.value = roleParam;
    }

    // ---- File upload display ----
    const fileInput = document.getElementById('resume');
    const fileDisplay = document.getElementById('file-display');
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    if (fileInput && fileDisplay) {
        fileInput.addEventListener('change', () => {
            const file = fileInput.files[0];
            if (!file) {
                fileDisplay.innerHTML = '<strong>Click to upload</strong> or drag &amp; drop<br><span style="font-size: 0.85rem; color: var(--text-dim);">PDF, DOC, DOCX · Max 5MB</span>';
                fileDisplay.classList.remove('has-file');
                return;
            }
            if (file.size > MAX_FILE_SIZE) {
                alert('File is too big. Maximum size is 5MB.');
                fileInput.value = '';
                return;
            }
            const sizeKB = (file.size / 1024).toFixed(0);
            fileDisplay.innerHTML = `✓ <strong>${file.name}</strong><br><span style="font-size: 0.85rem; color: var(--text-dim);">${sizeKB} KB · Click to change</span>`;
            fileDisplay.classList.add('has-file');
        });
    }

    // ---- Role-dependent portfolio requirement ----
    const roleSelect = document.getElementById('role');
    const portfolioInput = form.querySelector('[name="portfolio"]');
    const portfolioGroup = document.getElementById('portfolio-group');

    const updatePortfolioRequirement = () => {
        const role = roleSelect.value;
        const needsPortfolio = role === 'designer' || role === 'editor';
        if (portfolioInput) {
            portfolioInput.required = needsPortfolio;
            if (portfolioGroup) {
                portfolioGroup.style.opacity = needsPortfolio ? '1' : '0.7';
            }
        }
    };

    if (roleSelect) {
        roleSelect.addEventListener('change', updatePortfolioRequirement);
        updatePortfolioRequirement();
    }

    // ---- Validation helpers ----
    const showError = (fieldName, show = true) => {
        const err = form.querySelector(`.form-error[data-for="${fieldName}"]`);
        if (err) err.classList.toggle('active', show);
    };

    const clearAllErrors = () => {
        form.querySelectorAll('.form-error').forEach(e => e.classList.remove('active'));
    };

    const validate = () => {
        clearAllErrors();
        let valid = true;
        const data = new FormData(form);

        // Required text fields
        const required = ['role', 'firstName', 'lastName', 'city', 'experience', 'whyYou'];
        required.forEach(name => {
            const val = (data.get(name) || '').toString().trim();
            if (!val) {
                showError(name, true);
                valid = false;
            }
        });

        // Email
        const email = (data.get('email') || '').toString().trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showError('email', true);
            valid = false;
        }

        // Phone (basic length check)
        const phone = (data.get('phone') || '').toString().trim();
        if (!phone || phone.length < 8) {
            showError('phone', true);
            valid = false;
        }

        // Resume
        if (!fileInput || !fileInput.files[0]) {
            showError('resume', true);
            valid = false;
        }

        // Portfolio (if designer/editor)
        const role = (data.get('role') || '').toString();
        if (role === 'designer' || role === 'editor') {
            const portfolio = (data.get('portfolio') || '').toString().trim();
            if (!portfolio || !/^https?:\/\//i.test(portfolio)) {
                showError('portfolio', true);
                valid = false;
            }
        }

        // Why you (min 20 chars)
        const whyYou = (data.get('whyYou') || '').toString().trim();
        if (whyYou.length < 20) {
            showError('whyYou', true);
            valid = false;
        }

        // Consent
        const consent = document.getElementById('consent');
        if (!consent || !consent.checked) {
            showError('consent', true);
            valid = false;
        }

        return valid;
    };

    // ---- Submit handler ----
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validate()) {
            // Scroll to first error
            const firstErr = form.querySelector('.form-error.active');
            if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        const submitBtn = document.getElementById('submit-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending...';

        // ---- DEMO BEHAVIOR ----
        // In the WordPress version this will POST to the server,
        // which will (a) save to database, (b) email to careers email.
        // For the static demo we simulate a successful submit.
        try {
            await new Promise(r => setTimeout(r, 1200));

            // Hide form, show success
            form.style.display = 'none';
            const success = document.getElementById('form-success');
            if (success) {
                success.classList.add('active');
                success.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } catch (err) {
            alert('Something went wrong. Please try again or email us directly.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Submit Application <span class="btn-arrow">→</span>';
        }
    });

    // ---- Live-clear errors as user types ----
    form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', () => {
            const name = field.name;
            if (name) showError(name, false);
        });
    });
})();
