
        const step1El = document.getElementById('step1');
        const step2El = document.getElementById('step2');
        const step1Dot = document.getElementById('step1Dot');
        const step2Dot = document.getElementById('step2Dot');
        const nextBtn = document.getElementById('nextStepBtn');
        const prevBtn = document.getElementById('prevStepBtn');
        const finalSubmit = document.getElementById('finalSubmitBtn');
        const step2Form = document.getElementById('step2Form');

        // Password toggles
        function bindToggle(toggleId, inputId) {
            const t = document.getElementById(toggleId);
            const i = document.getElementById(inputId);
            t.addEventListener('click', () => {
                i.type = i.type === 'password' ? 'text' : 'password';
                t.classList.toggle('show-password');
            });
        }
        bindToggle('passwordToggle', 'password');
        bindToggle('confirmToggle', 'confirmPassword');

        // Password strength meter
        const pwInp = document.getElementById('password');
        const meter = document.getElementById('strengthMeter');
        const lbl = document.getElementById('strengthLabel');
        const segs = ['s1','s2','s3','s4'].map(id => document.getElementById(id));
        const lbls = ['Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['#ff3b5c', '#ffaa00', '#00c896', '#00c896'];

        pwInp.addEventListener('input', () => {
            const v = pwInp.value;
            if (!v) { meter.style.display = 'none'; return; }
            meter.style.display = 'block';
            let score = 0;
            if (v.length >= 8) score++;
            if (/[A-Z]/.test(v)) score++;
            if (/[0-9]/.test(v)) score++;
            if (/[^A-Za-z0-9]/.test(v)) score++;
            segs.forEach((s, i) => { s.className = 'strength-segment' + (i < score ? ' ' + ['weak','fair','good','strong'][score-1] : ''); });
            const idx = Math.max(0, score - 1);
            lbl.textContent = lbls[idx];
            lbl.style.color = colors[idx];
        });

        // Validation helpers
        function showError(inputId, errorId, msg) {
            const group = document.getElementById(inputId).closest('.form-group');
            group.classList.add('error');
            const errSpan = document.getElementById(errorId);
            errSpan.textContent = msg;
            errSpan.classList.add('show');
            const inp = document.getElementById(inputId);
            inp.style.animation = 'gentleShake 0.4s ease';
            setTimeout(() => inp.style.animation = '', 400);
        }
        function clearError(inputId, errorId) {
            const group = document.getElementById(inputId)?.closest('.form-group');
            if (group) group.classList.remove('error');
            const errSpan = document.getElementById(errorId);
            errSpan.classList.remove('show');
            setTimeout(() => errSpan.textContent = '', 200);
        }

        // Step 1 validation
        function validateStep1() {
            let valid = true;
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const pass = document.getElementById('password').value;
            const confirm = document.getElementById('confirmPassword').value;

            clearError('name', 'nameError');
            clearError('email', 'emailError');
            clearError('password', 'passwordError');
            clearError('confirmPassword', 'confirmError');

            if (!name) { showError('name', 'nameError', 'Full name is required'); valid = false; }
            else if (name.length < 2) { showError('name', 'nameError', 'Name must be at least 2 characters'); valid = false; }

            if (!email) { showError('email', 'emailError', 'Email is required'); valid = false; }
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'emailError', 'Enter a valid email'); valid = false; }

            if (!pass) { showError('password', 'passwordError', 'Password is required'); valid = false; }
            else if (pass.length < 8) { showError('password', 'passwordError', 'Password must be at least 8 characters'); valid = false; }

            if (!confirm) { showError('confirmPassword', 'confirmError', 'Please confirm password'); valid = false; }
            else if (pass !== confirm) { showError('confirmPassword', 'confirmError', 'Passwords do not match'); valid = false; }

            return valid;
        }

        // Step 2 validation (health profile)
        function validateStep2() {
            let valid = true;
            const age = document.getElementById('age').value;
            const height = document.getElementById('height').value;
            const weight = document.getElementById('weight').value;
            const goalWeight = document.getElementById('goalWeight').value;
            const calGoal = document.getElementById('calGoal').value;
            const stepsGoal = document.getElementById('stepsGoal').value;
            const waterGoal = document.getElementById('waterGoal').value;
            const sleepGoal = document.getElementById('sleepGoal').value;

            const fields = [
                { id: 'age', errId: 'ageError', msg: 'Enter a valid age (1-120)' },
                { id: 'height', errId: 'heightError', msg: 'Height must be between 100-250 cm' },
                { id: 'weight', errId: 'weightError', msg: 'Weight must be between 30-300 kg' },
                { id: 'goalWeight', errId: 'goalWeightError', msg: 'Goal weight must be between 30-300 kg' },
                { id: 'calGoal', errId: 'calGoalError', msg: 'Calorie goal must be at least 1000' },
                { id: 'stepsGoal', errId: 'stepsGoalError', msg: 'Steps goal must be at least 1000' },
                { id: 'waterGoal', errId: 'waterGoalError', msg: 'Water goal must be 1-20 glasses' },
                { id: 'sleepGoal', errId: 'sleepGoalError', msg: 'Sleep goal must be 4-12 hours' }
            ];

            fields.forEach(f => clearError(f.id, f.errId));

            if (!age || age < 1 || age > 120) { showError('age', 'ageError', fields[0].msg); valid = false; }
            if (!height || height < 100 || height > 250) { showError('height', 'heightError', fields[1].msg); valid = false; }
            if (!weight || weight < 30 || weight > 300) { showError('weight', 'weightError', fields[2].msg); valid = false; }
            if (!goalWeight || goalWeight < 30 || goalWeight > 300) { showError('goalWeight', 'goalWeightError', fields[3].msg); valid = false; }
            if (!calGoal || calGoal < 1000) { showError('calGoal', 'calGoalError', fields[4].msg); valid = false; }
            if (!stepsGoal || stepsGoal < 1000) { showError('stepsGoal', 'stepsGoalError', fields[5].msg); valid = false; }
            if (!waterGoal || waterGoal < 1 || waterGoal > 20) { showError('waterGoal', 'waterGoalError', fields[6].msg); valid = false; }
            if (!sleepGoal || sleepGoal < 4 || sleepGoal > 12) { showError('sleepGoal', 'sleepGoalError', fields[7].msg); valid = false; }

            return valid;
        }

        // Switch step
        function goToStep(step) {
            if (step === 1) {
                step1El.classList.remove('hidden');
                step2El.classList.add('hidden');
                step1Dot.classList.add('active');
                step1Dot.classList.remove('completed');
                step2Dot.classList.remove('active', 'completed');
            } else {
                step1El.classList.add('hidden');
                step2El.classList.remove('hidden');
                step1Dot.classList.remove('active');
                step1Dot.classList.add('completed');
                step2Dot.classList.add('active');
                step2Dot.classList.remove('completed');
            }
        }

        nextBtn.addEventListener('click', () => {
            if (validateStep1()) {
                goToStep(2);
            }
        });

        prevBtn.addEventListener('click', () => {
            goToStep(1);
        });

        // Save to dashboard - matches dashboard's settings structure
        function saveToDashboard() {
            const settings = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                age: parseInt(document.getElementById('age').value),
                gender: document.getElementById('gender').value,     // BUG FIX: include gender
                height: parseInt(document.getElementById('height').value),
                weight: parseFloat(document.getElementById('weight').value),
                goalWeight: parseFloat(document.getElementById('goalWeight').value) || parseFloat(document.getElementById('weight').value), // BUG FIX: use actual goal weight input
                calGoal: parseInt(document.getElementById('calGoal').value),
                stepsGoal: parseInt(document.getElementById('stepsGoal').value),
                waterGoal: parseInt(document.getElementById('waterGoal').value),
                sleepGoal: parseFloat(document.getElementById('sleepGoal').value),
                onboarded: true   // BUG FIX #1: was missing — dashboard was re-showing onboarding after signup
            };
            const dashboardData = {
                settings: settings,
                entries: []
            };
            localStorage.setItem('hp_v4', JSON.stringify(dashboardData));
            // BUG FIX #2: set session so login.js and dashboard.js know user is authenticated
            sessionStorage.setItem('hp_auth', '1');
        }

        // Final submit - redirect to dashboard.html
        step2Form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateStep2()) return;

            const submitBtn = document.getElementById('finalSubmitBtn');
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Simulate network delay
            await new Promise(r => setTimeout(r, 1500));

            saveToDashboard();

            // Hide forms, show success
            step2El.classList.add('hidden');
            document.querySelector('.step-indicator').style.display = 'none';
            document.querySelector('.divider').style.display = 'none';
            document.querySelector('.social-login').style.display = 'none';
            document.querySelector('.signup-link').style.display = 'none';
            const successMsg = document.getElementById('successMessage');
            successMsg.style.display = 'block';
            setTimeout(() => successMsg.classList.add('show'), 50);

            // Redirect to dashboard (main dashboard, not settings tab)
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2200);
        });

        // Real-time confirm password check
        document.getElementById('confirmPassword').addEventListener('input', () => {
            const p = document.getElementById('password').value;
            const c = document.getElementById('confirmPassword').value;
            if (c && c !== p) showError('confirmPassword', 'confirmError', 'Passwords do not match');
            else clearError('confirmPassword', 'confirmError');
        });

        // Clear errors on input
        ['name','email','password'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => clearError(id, id + 'Error'));
        });
        ['age','height','weight','goalWeight','calGoal','stepsGoal','waterGoal','sleepGoal'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => clearError(id, id + 'Error'));
        });

        // Soft input effect
        document.querySelectorAll('.input-group input, .input-group select').forEach(el => {
            el.addEventListener('focus', () => el.closest('.input-group').style.transform = 'scale(0.99)');
            el.addEventListener('blur', () => el.closest('.input-group').style.transform = '');
        });

        // Mouse movement light effect
        const card = document.getElementById('signupCard');
        document.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) - rect.width / 2) / (rect.width / 2) * 15;
            const y = ((e.clientY - rect.top) - rect.height / 2) / (rect.height / 2) * 15;
            card.style.boxShadow = `${x}px ${y}px 40px #bec3cf, ${-x}px ${-y}px 40px #ffffff`;
        });
