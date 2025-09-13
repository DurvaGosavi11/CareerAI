// Test Page JavaScript

// Enhanced animation functionality for test interactions
function initTestAnimations() {
    // Animate test cards on load
    const testCards = document.querySelectorAll('.test-card');
    testCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.classList.add('animated');
        }, index * 200);
    });

    // Animate question containers
    function animateQuestion(questionContainer) {
        if (questionContainer) {
            questionContainer.style.opacity = '0';
            questionContainer.style.transform = 'scale(0.9)';
            
            setTimeout(() => {
                questionContainer.classList.add('animated');
            }, 100);
        }
    }

    // Animate option buttons
    function animateOptions() {
        const options = document.querySelectorAll('.option-btn');
        options.forEach((option, index) => {
            option.style.opacity = '0';
            option.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                option.classList.add('animated');
            }, index * 100);
        });
    }

    // Enhanced progress bar animation
    function animateProgressBar(progress) {
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.transition = 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            progressBar.style.width = progress + '%';
        }
    }

    // Animate timer with pulse effect
    function animateTimer() {
        const timer = document.querySelector('.timer');
        if (timer) {
            timer.classList.add('pulse-glow');
        }
    }

    // Expose animation functions globally
    window.testAnimations = {
        animateQuestion,
        animateOptions,
        animateProgressBar,
        animateTimer
    };
}

// Initialize test animations when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initTestAnimations();
    // Initialize the test manager
    const testManager = new TestManager();
    testManager.init();
});

class TestManager {
    constructor() {
        // API base URL
        this.apiBaseUrl = 'http://localhost:3000';
        
        // Test state
        this.currentTest = null;
        this.currentSession = null;
        this.currentQuestion = 0;
        this.questions = [];
        this.answers = [];
        this.timeRemaining = 0;
        this.timerInterval = null;
    }
    
    init() {
        // Initialize event listeners
        this.initEventListeners();
        
        // Show test selection by default
        this.showTestSelection();
    }
    
    initEventListeners() {
        // Test selection
        document.querySelectorAll('.select-test-btn').forEach(button => {
            button.addEventListener('click', (event) => {
                const testCard = event.target.closest('.test-card');
                if (testCard) {
                    this.currentTest = testCard.dataset.testType;
                    this.showTestConfig();
                }
            });
        });
        
        // Configuration buttons
        document.getElementById('startTestBtn').addEventListener('click', () => this.startTest());
        document.getElementById('backToSelectionBtn').addEventListener('click', () => this.showTestSelection());

        // Test navigation
        document.getElementById('nextBtn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('previousBtn').addEventListener('click', () => this.previousQuestion());
        document.getElementById('submitTestBtn').addEventListener('click', () => this.submitTest());

        // Results buttons
        document.getElementById('retakeTestBtn').addEventListener('click', () => this.retakeTest());
        document.getElementById('backToHomeBtn').addEventListener('click', () => window.location.href = 'index.html');
        
        // View history button
        document.getElementById('viewHistoryBtn').addEventListener('click', () => this.viewTestHistory());
        document.getElementById('backToTestsBtn').addEventListener('click', () => this.showTestSelection());
    }
    
    // Show test selection
    showTestSelection() {
        document.getElementById('testSelection').style.display = 'block';
        document.getElementById('testConfig').classList.remove('active');
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.remove('active');
        document.getElementById('testHistoryContainer').classList.remove('active');
        
        // Reset test state
        this.currentTest = null;
        this.currentSession = null;
        this.currentQuestion = 0;
        this.questions = [];
        this.answers = [];
        this.timeRemaining = 0;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    // Show test configuration
    showTestConfig() {
        document.getElementById('testSelection').style.display = 'none';
        document.getElementById('testConfig').classList.add('active');
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.remove('active');
        document.getElementById('testHistoryContainer').classList.remove('active');
        
        // Show the appropriate test configuration based on the selected test type
        if (this.currentTest === 'aptitude') {
            document.getElementById('testTypeDisplay').textContent = 'Cognitive Aptitude Test';
            document.getElementById('domainGroup').style.display = 'none';
        } else if (this.currentTest === 'technical') {
            document.getElementById('testTypeDisplay').textContent = 'Technical Skills Assessment';
            // Show domain selection for technical test
            document.getElementById('domainGroup').style.display = 'block';
            
            // Populate domain dropdown with options
            const domainSelect = document.getElementById('domainSelect');
            domainSelect.innerHTML = ''; // Clear existing options
            
            const domains = [
                { value: 'all', label: 'All Domains' },
                { value: 'webdev', label: 'Web Development' },
                { value: 'python', label: 'Python' },
                { value: 'database', label: 'Database' },
                { value: 'cybersecurity', label: 'Cybersecurity' },
                { value: 'machine_learning', label: 'Machine Learning' },
                { value: 'networking', label: 'Networking' },
                { value: 'devops', label: 'DevOps' },
                { value: 'cloud_computing', label: 'Cloud Computing' },
                { value: 'programming', label: 'Programming' }
            ];
            
            domains.forEach(domain => {
                const option = document.createElement('option');
                option.value = domain.value;
                option.textContent = domain.label;
                domainSelect.appendChild(option);
            });
        } else if (this.currentTest === 'softSkills') {
            document.getElementById('testTypeDisplay').textContent = 'Professional Skills Evaluation';
            // Hide domain selection for soft skills test
            document.getElementById('domainGroup').style.display = 'none';
        }
    }
    
    // Start the test
    startTest() {
        // Get configuration values
        const level = document.getElementById('levelSelect').value;
        const questionCount = parseInt(document.getElementById('questionCountSelect').value);
        const timeLimit = parseInt(document.getElementById('timeLimitSelect').value);
        
        // Get domain for technical test
        let domain = 'all';
        if (this.currentTest === 'technical') {
            domain = document.getElementById('domainSelect').value;
        }
        
        // Show loading indicator
        this.showLoading(true, 'Initializing test...');
        
        // Initialize test session with backend
        fetch(`${this.apiBaseUrl}/api/test/initialize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                testType: this.currentTest,
                level,
                questionCount,
                timeLimit,
                domain
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Store session data
                this.currentSession = data.data.sessionId;
                this.timeRemaining = timeLimit * 60; // Convert to seconds
                
                // Start the test interface
                this.showTestInterface();
                
                // Display first question
                this.displayQuestion(data.data.firstQuestion);
                
                // Start the timer
                this.startTimer();
            } else {
                // Show error message
                this.showError('Failed to initialize test: ' + data.message);
            }
            
            // Hide loading indicator
            this.showLoading(false);
        })
        .catch(error => {
            console.error('Error initializing test:', error);
            this.showError('Failed to connect to the server. Please try again.');
            this.showLoading(false);
        });
    }
    
    // Show test interface
    showTestInterface() {
        document.getElementById('testSelection').style.display = 'none';
        document.getElementById('testConfig').classList.remove('active');
        document.getElementById('testInterface').classList.add('active');
        document.getElementById('resultsContainer').classList.remove('active');
        document.getElementById('testHistoryContainer').classList.remove('active');
    }
    
    // Display a question
    displayQuestion(questionData) {
        const questionContainer = document.getElementById('questionContainer');
        const questionText = document.getElementById('questionText');
        const optionsContainer = document.getElementById('optionsContainer');
        const questionCounter = document.getElementById('questionCounter');
        
        // Set question text
        questionText.textContent = questionData.question;
        
        // Clear previous options
        optionsContainer.innerHTML = '';
        
        // Add options
        questionData.options.forEach((option, index) => {
            const optionLabel = String.fromCharCode(65 + index); // A, B, C, D
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.innerHTML = `
                <input type="radio" name="answer" id="option${optionLabel}" value="${optionLabel}">
                <label for="option${optionLabel}">
                    <span class="option-label">${optionLabel}</span>
                    <span class="option-text">${option}</span>
                </label>
            `;
            optionsContainer.appendChild(optionElement);
            
            // Add event listener to option
            optionElement.querySelector('input').addEventListener('change', (event) => {
                if (event.target.checked) {
                    this.selectAnswer(optionLabel);
                }
            });
        });
        
        // Update question counter
        questionCounter.textContent = `Question ${this.currentQuestion + 1} of ${this.questions.length || '?'}`;
        
        // Enable/disable navigation buttons
        document.getElementById('previousBtn').disabled = (this.currentQuestion === 0);
        document.getElementById('nextBtn').disabled = false;
        document.getElementById('submitTestBtn').style.display = 'none';
    }
    
    // Select an answer
    selectAnswer(answer) {
        // Store the answer
        this.answers[this.currentQuestion] = answer;
        
        // Submit the answer to the backend
        fetch(`${this.apiBaseUrl}/api/test/answer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sessionId: this.currentSession,
                answer,
                questionNumber: this.currentQuestion + 1
            })
        })
        .then(response => response.json())
        .catch(error => {
            console.error('Error submitting answer:', error);
            // Continue anyway - we'll store the answer locally
        });
    }
    
    // Move to the next question
    nextQuestion() {
        // Check if we have an answer for the current question
        if (!this.answers[this.currentQuestion]) {
            if (!confirm('You haven\'t answered this question. Continue anyway?')) {
                return;
            }
        }
        
        // Increment question counter
        this.currentQuestion++;
        
        // Check if we need to fetch the next question
        if (this.currentQuestion >= this.questions.length) {
            // Fetch the next question from the backend
            this.showLoading(true, 'Loading next question...');
            
            fetch(`${this.apiBaseUrl}/api/test/question/${this.currentSession}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        if (data.data.completed) {
                            // All questions completed, show submit button
                            document.getElementById('nextBtn').disabled = true;
                            document.getElementById('submitTestBtn').style.display = 'block';
                        } else {
                            // Add the question to our local cache
                            this.questions.push(data.data.question);
                            
                            // Display the question
                            this.displayQuestion(data.data.question);
                        }
                    } else {
                        this.showError('Failed to load question: ' + data.message);
                    }
                    
                    this.showLoading(false);
                })
                .catch(error => {
                    console.error('Error fetching question:', error);
                    this.showError('Failed to connect to the server. Please try again.');
                    this.showLoading(false);
                });
        } else {
            // Display the cached question
            this.displayQuestion(this.questions[this.currentQuestion]);
        }
    }
    
    // Move to the previous question
    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.displayQuestion(this.questions[this.currentQuestion]);
        }
    }
    
    // Submit the test
    submitTest() {
        if (!confirm('Are you sure you want to submit the test? You cannot change your answers after submission.')) {
            return;
        }
        
        // Show loading indicator
        this.showLoading(true, 'Submitting test...');
        
        // Stop the timer
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Get results from backend
        fetch(`${this.apiBaseUrl}/api/test/results/${this.currentSession}`)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Display results
                    this.displayResults(data.data);
                } else {
                    this.showError('Failed to get results: ' + data.message);
                }
                
                this.showLoading(false);
            })
            .catch(error => {
                console.error('Error submitting test:', error);
                this.showError('Failed to connect to the server. Please try again.');
                this.showLoading(false);
            });
    }
    
    // Display test results
    displayResults(resultsData) {
        document.getElementById('testSelection').style.display = 'none';
        document.getElementById('testConfig').classList.remove('active');
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.add('active');
        document.getElementById('testHistoryContainer').classList.remove('active');
        
        // Set results data
        document.getElementById('scoreValue').textContent = `${resultsData.results.score}%`;
        document.getElementById('correctAnswersValue').textContent = `${resultsData.results.correctAnswers} / ${resultsData.results.totalQuestions}`;
        
        // Add accuracy metric if available
        if (resultsData.results.accuracy !== undefined) {
            // Check if accuracy element exists, if not create it
            let accuracyRow = document.getElementById('accuracyRow');
            if (!accuracyRow) {
                // Create new row for accuracy
                accuracyRow = document.createElement('div');
                accuracyRow.id = 'accuracyRow';
                accuracyRow.className = 'result-row';
                
                const accuracyLabel = document.createElement('div');
                accuracyLabel.className = 'result-label';
                accuracyLabel.textContent = 'Accuracy:';
                
                const accuracyValue = document.createElement('div');
                accuracyValue.className = 'result-value';
                accuracyValue.id = 'accuracyValue';
                
                accuracyRow.appendChild(accuracyLabel);
                accuracyRow.appendChild(accuracyValue);
                
                // Insert after correctAnswersValue
                const correctAnswersRow = document.getElementById('correctAnswersValue').parentNode;
                correctAnswersRow.parentNode.insertBefore(accuracyRow, correctAnswersRow.nextSibling);
            }
            
            // Set accuracy value
            document.getElementById('accuracyValue').textContent = `${resultsData.results.accuracy}%`;
        }
        
        // Format time taken
        const minutes = Math.floor(resultsData.results.timeTaken / 60);
        const seconds = resultsData.results.timeTaken % 60;
        document.getElementById('timeTakenValue').textContent = `${minutes}m ${seconds}s`;
        
        // Add average time per question if available
        if (resultsData.results.averageTimePerQuestion !== undefined) {
            // Check if avgTime element exists, if not create it
            let avgTimeRow = document.getElementById('avgTimeRow');
            if (!avgTimeRow) {
                // Create new row for average time
                avgTimeRow = document.createElement('div');
                avgTimeRow.id = 'avgTimeRow';
                avgTimeRow.className = 'result-row';
                
                const avgTimeLabel = document.createElement('div');
                avgTimeLabel.className = 'result-label';
                avgTimeLabel.textContent = 'Avg. Time per Question:';
                
                const avgTimeValue = document.createElement('div');
                avgTimeValue.className = 'result-value';
                avgTimeValue.id = 'avgTimeValue';
                
                avgTimeRow.appendChild(avgTimeLabel);
                avgTimeRow.appendChild(avgTimeValue);
                
                // Insert after timeTakenValue
                const timeTakenRow = document.getElementById('timeTakenValue').parentNode;
                timeTakenRow.parentNode.insertBefore(avgTimeRow, timeTakenRow.nextSibling);
            }
            
            // Format average time
            const avgSeconds = resultsData.results.averageTimePerQuestion;
            document.getElementById('avgTimeValue').textContent = `${avgSeconds}s`;
        }
        
        // Set strengths
        const strengthsList = document.getElementById('strengthsList');
        strengthsList.innerHTML = '';
        resultsData.results.strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            strengthsList.appendChild(li);
        });
        
        // Set weaknesses
        const weaknessesList = document.getElementById('weaknessesList');
        weaknessesList.innerHTML = '';
        resultsData.results.weaknesses.forEach(weakness => {
            const li = document.createElement('li');
            li.textContent = weakness;
            weaknessesList.appendChild(li);
        });
        
        // Set recommendations
        const recommendationsList = document.getElementById('recommendationsList');
        recommendationsList.innerHTML = '';
        resultsData.results.recommendations.forEach(recommendation => {
            const li = document.createElement('li');
            li.textContent = recommendation;
            recommendationsList.appendChild(li);
        });
        
        // Set career recommendations
        const careerPathsList = document.getElementById('careerPathsList');
        careerPathsList.innerHTML = '';
        resultsData.results.careerRecommendations.careerPaths.forEach(careerPath => {
            const li = document.createElement('li');
            li.textContent = careerPath;
            careerPathsList.appendChild(li);
        });
    }
    
    // Start the timer
    startTimer() {
        const timerDisplay = document.getElementById('timerDisplay');
        
        // Update timer display immediately
        this.updateTimerDisplay();
        
        // Set up interval to update timer every second
        this.timerInterval = setInterval(() => {
            // Decrement time remaining
            this.timeRemaining--;
            
            // Update display
            this.updateTimerDisplay();
            
            // Check if time is up
            if (this.timeRemaining <= 0) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
                
                alert('Time is up! Your test will be submitted automatically.');
                this.submitTest();
            }
        }, 1000);
    }
    
    // Update timer display
    updateTimerDisplay() {
        const timerDisplay = document.getElementById('timerDisplay');
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Change color when time is running low
        if (this.timeRemaining < 60) { // Less than 1 minute
            timerDisplay.classList.add('timer-warning');
        } else {
            timerDisplay.classList.remove('timer-warning');
        }
    }
    
    // Show error message
    showError(message) {
        alert(message);
    }
    
    // Retake the test
    retakeTest() {
        this.showTestSelection();
    }
    
    // View test history
    viewTestHistory() {
        // This would typically fetch test history from the backend
        // For now, we'll just show a placeholder
        document.getElementById('testSelection').style.display = 'none';
        document.getElementById('testConfig').classList.remove('active');
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.remove('active');
        document.getElementById('testHistoryContainer').classList.add('active');
    }
    
    // Show loading indicator
    showLoading(show, message = 'Loading...') {
        const loading = document.getElementById('loading');
        const loadingText = document.getElementById('loading-text');
        
        if (show) {
            loadingText.textContent = message;
            loading.style.display = 'flex';
        } else {
            loading.style.display = 'none';
        }
    }
    
    // Show error message
    showError(message) {
        const errorContainer = document.getElementById('errorContainer');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorContainer.style.display = 'flex';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorContainer.style.display = 'none';
        }, 5000);
    }
    
    // Start test
    async startTest() {
        try {
            this.showLoading(true, 'Preparing your assessment...');
            
            const config = {
                testType: this.currentTest,
                level: document.getElementById('testLevel').value,
                questionCount: parseInt(document.getElementById('questionCount').value),
                timeLimit: parseInt(document.getElementById('timeLimit').value),
                userId: 'anonymous' // Always use anonymous user
            };

            if (this.currentTest === 'technical') {
                config.domain = document.getElementById('testDomain').value;
            }

            // Initialize test session with the backend API
            const apiBaseUrl = 'http://localhost:3000'; // Using the correct backend port
            this.apiBaseUrl = apiBaseUrl;
            const response = await fetch(`${this.apiBaseUrl}/api/test/initialize`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(config)
            });

            if (!response.ok) {
                // Handle error
                this.showError('Failed to initialize test. Please try again.');
                this.showLoading(false);
                return;
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Failed to initialize test');
            }
            
            this.currentSession = data.data.sessionId;
            this.timeRemaining = config.timeLimit * 60; // Convert to seconds
            this.currentQuestionData = data.data.firstQuestion;
            
            // Start the test interface
            this.startTestInterface();
            
        } catch (error) {
            console.error('Start test error:', error);
            // Show error in UI
            this.showError(error.message || 'Failed to start test');
            // Use fallback test if needed
            this.startFallbackTest();
        } finally {
            this.showLoading(false);
        }
    }

    startFallbackTest() {
        this.currentSession = 'fallback_' + Date.now();
        this.timeRemaining = parseInt(document.getElementById('timeLimit').value) * 60;
        this.startTestInterface();
    }

    startTestInterface() {
        document.getElementById('testConfig').classList.remove('active');
        document.getElementById('testInterface').classList.add('active');
        
        // Update display
        document.getElementById('testTypeDisplay').textContent = this.getTestTypeDisplay();
        
        // Start timer
        this.startTimer();
        
        // Load first question
        this.loadQuestion();
    }

    getTestTypeDisplay() {
        const types = {
            'aptitude': 'Cognitive Aptitude Test',
            'technical': 'Technical Skills Assessment',
            'softSkills': 'Professional Skills Evaluation'
        };
        return types[this.currentTest] || 'Test';
    }

    startTimer() {
        this.updateTimerDisplay();
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.timeRemaining <= 0) {
                this.submitTest();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    async loadQuestion() {
        try {
            if (this.currentSession.startsWith('fallback_')) {
                this.displayFallbackQuestion();
                return;
            }
            
            this.showLoading(true, 'Loading question...');

            const response = await fetch(`${this.apiBaseUrl}/api/test/question/${this.currentSession}`);
            
            if (!response.ok) {
                throw new Error('Failed to load question');
            }

            const data = await response.json();
            
            if (data.data.completed) {
                this.submitTest();
                return;
            }

            // Store question data
            this.questions[this.currentQuestion] = data.data.question;
            
            // Display question
            this.displayQuestion();
            
            // Update progress
            this.updateProgress();
            
            // Hide loading indicator
            this.showLoading(false);
            
        } catch (error) {
            console.error('Load question error:', error);
            this.showError('Failed to load question. Using fallback question instead.');
            this.displayFallbackQuestion();
            this.showLoading(false);
        }
    }

    displayQuestion() {
        const question = this.questions[this.currentQuestion];
        
        document.getElementById('questionText').textContent = question.question;
        
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'option';
            optionDiv.innerHTML = `
                <span class="option-label">${String.fromCharCode(65 + index)}</span>
                <span>${option}</span>
            `;
            
            // Check if this option was previously selected
            if (this.answers[this.currentQuestion] === index) {
                optionDiv.classList.add('selected');
            }
            
            optionDiv.addEventListener('click', (event) => this.selectOption(index, event));
            optionsContainer.appendChild(optionDiv);
        });
        
        // Update navigation buttons
        this.updateNavigationButtons();
    }

    displayFallbackQuestion() {
        // Show loading state while waiting for Gemini to generate questions
        document.getElementById('questionText').textContent = 'Generating question...';
        document.getElementById('optionsContainer').innerHTML = '<div style="text-align: center; padding: 2rem;"><div class="spinner"></div><p>Next question...</p></div>';
        
        // Simulate API call delay
        setTimeout(() => {
            // Create a placeholder question structure for Gemini integration
            const placeholderQuestion = {
                question: 'What is the primary purpose of a RESTful API?',
                options: [
                    'To create user interfaces', 
                    'To enable communication between different software systems', 
                    'To store data in a database', 
                    'To optimize website loading speed'
                ],
                correctAnswer: 1
            };
            
            this.questions[this.currentQuestion] = placeholderQuestion;
            this.displayQuestion();
        }, 2000);
    }

    selectOption(optionIndex, event) {
        // Remove previous selection
        document.querySelectorAll('.option').forEach(opt => opt.classList.remove('selected'));
        
        // Select current option
        event.target.closest('.option').classList.add('selected');
        
        // Store answer
        this.answers[this.currentQuestion] = optionIndex;
    }

    updateProgress() {
        const totalQuestions = parseInt(document.getElementById('questionCount').value);
        const progress = ((this.currentQuestion + 1) / totalQuestions) * 100;
        
        document.getElementById('progressFill').style.width = `${progress}%`;
        document.getElementById('questionProgress').textContent = 
            `Question ${this.currentQuestion + 1} of ${totalQuestions}`;
    }

    updateNavigationButtons() {
        const totalQuestions = parseInt(document.getElementById('questionCount').value);
        
        document.getElementById('previousBtn').disabled = this.currentQuestion === 0;
        document.getElementById('nextBtn').style.display = 
            this.currentQuestion === totalQuestions - 1 ? 'none' : 'inline-block';
        document.getElementById('submitTestBtn').style.display = 
            this.currentQuestion === totalQuestions - 1 ? 'inline-block' : 'none';
    }

    nextQuestion() {
        if (this.currentQuestion < parseInt(document.getElementById('questionCount').value) - 1) {
            this.currentQuestion++;
            this.loadQuestion();
        }
    }

    previousQuestion() {
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            this.displayQuestion();
            this.updateProgress();
        }
    }

    async submitTest() {
        try {
            this.showLoading(true, 'Submitting your answers...');
            
            // Clear timer
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
            }
            
            // Submit all answers
            if (!this.currentSession.startsWith('fallback_')) {
                for (let i = 0; i < this.answers.length; i++) {
                    if (this.answers[i] !== undefined) {
                        await fetch(`${this.apiBaseUrl}/api/test/answer`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                sessionId: this.currentSession,
                                questionIndex: i,
                                answer: String.fromCharCode(65 + this.answers[i]) // Convert to letter format (A, B, C, D)
                            })
                        });
                    }
                }
                
                // Get results
                this.showLoading(true, 'AI is analyzing your results...');
                const response = await fetch(`${this.apiBaseUrl}/api/test/results/${this.currentSession}`, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    this.displayResults(data.data);
                    return;
                }
            }
            
            // Show fallback results
            this.displayFallbackResults();
            
        } catch (error) {
            console.error('Submit test error:', error);
            this.displayFallbackResults();
        } finally {
            this.showLoading(false);
        }
    }

    displayResults(results) {
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.add('active');
        
        // Display score
        document.getElementById('scoreDisplay').textContent = `${results.results.score}%`;
        
        // Display strengths
        const strengthsHtml = results.results.strengths.map(strength => 
            `<div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">✓ ${strength}</div>`
        ).join('');
        document.getElementById('strengthsList').innerHTML = strengthsHtml;
        
        // Display weaknesses
        const weaknessesHtml = results.results.weaknesses.map(weakness => 
            `<div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">⚠ ${weakness}</div>`
        ).join('');
        document.getElementById('weaknessesList').innerHTML = weaknessesHtml;
        
        // Display recommendations
        const recommendationsHtml = results.results.recommendations.map(rec => 
            `<div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">💡 ${rec}</div>`
        ).join('');
        document.getElementById('recommendationsList').innerHTML = recommendationsHtml;
        
        // Display career paths
        if (results.results.careerRecommendations) {
            const careerHtml = results.results.careerRecommendations.careerPaths.map(path => 
                `<div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">🎯 ${path}</div>`
            ).join('');
            document.getElementById('careerPathsList').innerHTML = careerHtml;
        }
    }

    displayFallbackResults() {
        document.getElementById('testInterface').classList.remove('active');
        document.getElementById('resultsContainer').classList.add('active');
        
        // Display fallback score
        document.getElementById('scoreDisplay').textContent = '78%';
        
        // Display fallback strengths
        document.getElementById('strengthsList').innerHTML = `
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">✓ Strong problem-solving abilities</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">✓ Excellent analytical thinking</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">✓ Good technical knowledge</div>
        `;
        
        // Display fallback weaknesses
        document.getElementById('weaknessesList').innerHTML = `
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">⚠ Could improve on system design concepts</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">⚠ More practice needed with algorithm optimization</div>
        `;
        
        // Display fallback recommendations
        document.getElementById('recommendationsList').innerHTML = `
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">💡 Focus on advanced system architecture patterns</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">💡 Practice more complex algorithm challenges</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">💡 Consider taking a specialized course in your domain</div>
        `;
        
        // Display fallback career paths
        document.getElementById('careerPathsList').innerHTML = `
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">🎯 Software Engineer</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">🎯 Full Stack Developer</div>
            <div style="padding: 0.75rem 0; border-bottom: 1px solid #eee;">🎯 Backend Developer</div>
        `;
    }

    retakeTest() {
        // Reset test state
        this.currentQuestion = 0;
        this.questions = [];
        this.answers = [];
        this.currentSession = null;
        
        // Show test configuration
        this.showTestConfig();
    }

    viewTestHistory() {
        document.getElementById('testSelection').style.display = 'none';
        document.getElementById('testHistoryContainer').classList.add('active');
        
        // For now, show a placeholder message
        document.getElementById('testHistoryList').innerHTML = `
            <div class="history-item">
                <div class="history-header">
                    <h3>Technical Skills Assessment</h3>
                    <span class="history-date">Today</span>
                </div>
                <div class="history-details">
                    <div class="history-score">78%</div>
                    <div class="history-info">
                        <p><strong>Level:</strong> Intermediate</p>
                        <p><strong>Domain:</strong> Web Development</p>
                        <p><strong>Time Taken:</strong> 25 minutes</p>
                    </div>
                </div>
                <button class="btn btn-secondary">View Details</button>
            </div>
        `;
    }
}