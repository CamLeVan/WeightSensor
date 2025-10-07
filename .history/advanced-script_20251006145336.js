// Advanced Smart Elevator System with AI, IoT & Predictive Analytics
class AdvancedElevatorSystem {
    constructor() {
        this.currentFloor = 1;
        this.targetFloor = 1;
        this.currentWeight = 0;
        this.maxWeight = 1000;
        this.maxPeople = 15; // FIXED: Thêm limit số người
        this.people = [];
        this.isMoving = false;
        this.doorsOpen = true;
        this.selectedFloor = null;
        this.inputMode = 'manual';
        
        // Realistic elevator system
        this.pickupFloors = []; // Floors where people are waiting
        this.destinationFloors = []; // Floors where people want to go
        this.isPickingUp = false;
        this.isDelivering = false;
        this.currentTrip = null;
        
        // Advanced metrics
        this.energyConsumption = 0;
        this.totalTrips = 0;
        this.efficiencyScore = 98.5;
        this.maintenanceDays = 15 * 30; // FIXED: Scale để sim chậm hơn (30s per "day")
        
        // IoT Sensors data
        this.sensors = {
            weight: { value: 0, status: 'safe', unit: 'kg' },
            temperature: { value: 22, status: 'safe', unit: '°C' },
            vibration: { value: 0.2, status: 'safe', unit: 'g' },
            power: { value: 380, status: 'safe', unit: 'V' }
        };
        
        // AI & ML data
        this.aiPredictions = {
            weightPrediction: 0,
            maintenancePrediction: 15,
            energyOptimization: 0,
            trafficPattern: []
        };
        
        // Analytics data
        this.analyticsData = {
            weightHistory: [],
            efficiencyHistory: [],
            energyHistory: [],
            tripHistory: []
        };
        
        // Charts
        this.weightChart = null;
        this.efficiencyChart = null;
        
        this.initializeElements();
        this.bindEvents();
        this.initializeCharts();
        this.startSensorSimulation();
        this.updateDisplay();
        this.logMessage('Hệ thống AI đã sẵn sàng. Machine Learning engine đang hoạt động!', 'system');
    }

    initializeElements() {
        // Main elements
        this.elevatorCabin = document.getElementById('elevatorCabin');
        this.leftDoor = document.getElementById('leftDoor');
        this.rightDoor = document.getElementById('rightDoor');
        this.currentFloorDisplay = document.getElementById('currentFloor');
        this.weightValue = document.getElementById('weightValue');
        this.capacityFill = document.getElementById('capacityFill');
        this.capacityText = document.getElementById('capacityText');
        
        // Control elements
        this.weightInput = document.getElementById('weightInput');
        this.addPersonBtn = document.getElementById('addPersonBtn');
        this.pickupButtons = document.querySelectorAll('.pickup-btn');
        this.destinationButtons = document.querySelectorAll('.destination-btn');
        this.pickupBtn = document.getElementById('pickupBtn');
        this.goBtn = document.getElementById('goBtn');
        this.continuousTripBtn = document.getElementById('continuousTripBtn');
        this.smartGoBtn = document.getElementById('smartGoBtn');
        this.reduceWeightBtn = document.getElementById('reduceWeightBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.errorMessage = document.getElementById('errorMessage');
        
        // Display elements
        this.peopleCount = document.getElementById('peopleCount');
        this.floorStatusDisplay = document.getElementById('currentFloorDisplay');
        this.pickupFloorsDisplay = document.getElementById('pickupFloorsDisplay');
        this.destinationFloorsDisplay = document.getElementById('destinationFloorsDisplay');
        this.pickupCount = document.getElementById('pickupCount');
        this.destinationCount = document.getElementById('destinationCount');
        
        // Clear buttons
        this.clearPickupBtn = document.getElementById('clearPickupBtn');
        this.clearDestinationBtn = document.getElementById('clearDestinationBtn');
        
        // Mode buttons
        this.modeButtons = document.querySelectorAll('.mode-btn');
        this.aiPrediction = document.getElementById('aiPrediction');
        this.predictedWeight = document.getElementById('predictedWeight');
        
        // Energy monitor
        this.energyFill = document.getElementById('energyFill');
        this.energyConsumption = document.getElementById('energyConsumption');
        this.energyEfficiency = document.getElementById('energyEfficiency');
        
        // Status elements
        this.logContainer = document.getElementById('logContainer');
        this.exportLogBtn = document.getElementById('exportLogBtn');
        this.clearLogBtn = document.getElementById('clearLogBtn');
        this.peopleList = document.getElementById('peopleList');
        this.emergencyPanel = document.getElementById('emergencyPanel');
        this.emergencyMessage = document.getElementById('emergencyMessage');
        this.emergencyResetBtn = document.getElementById('emergencyResetBtn');
        
        // Header stats
        this.aiStatus = document.getElementById('aiStatus');
        this.cloudStatus = document.getElementById('cloudStatus');
        this.efficiencyScoreEl = document.getElementById('efficiencyScore'); // FIXED: Rename để tránh conflict với property
        
        // Sensor elements
        this.weightSensorValue = document.getElementById('weightSensorValue');
        this.weightSensorStatus = document.getElementById('weightSensorStatus');
        this.tempSensorValue = document.getElementById('tempSensorValue');
        this.tempSensorStatus = document.getElementById('tempSensorStatus');
        this.vibSensorValue = document.getElementById('vibSensorValue');
        this.vibSensorStatus = document.getElementById('vibSensorStatus');
        this.powerSensorValue = document.getElementById('powerSensorValue');
        this.powerSensorStatus = document.getElementById('powerSensorStatus');
        
        // Predictive alerts
        this.maintenanceAlert = document.getElementById('maintenanceAlert');
    }

    bindEvents() {
        // Mode selection
        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', () => this.switchInputMode(btn.dataset.mode));
        });
        
        // Add person button
        this.addPersonBtn.addEventListener('click', () => this.addPerson());
        
        // Weight input enter key
        this.weightInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPerson();
        });
        
        // Disable input when moving
        this.weightInput.addEventListener('focus', () => {
            if (this.isMoving) {
                this.weightInput.blur();
                this.showError('Không thể nhập khi thang máy đang di chuyển');
            }
        });
        
        // Floor selection
        this.pickupButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectPickupFloor(parseInt(btn.dataset.floor)));
        });
        
        this.destinationButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectDestinationFloor(parseInt(btn.dataset.floor)));
        });
        
        // Action buttons
        this.pickupBtn.addEventListener('click', () => this.startPickup());
        this.goBtn.addEventListener('click', () => this.startMovement());
        this.continuousTripBtn.addEventListener('click', () => this.startContinuousTrip());
        this.smartGoBtn.addEventListener('click', () => this.startSmartMovement());
        this.reduceWeightBtn.addEventListener('click', () => this.reduceWeight());
        
        // Clear buttons
        this.clearPickupBtn.addEventListener('click', () => this.clearPickupFloors());
        this.clearDestinationBtn.addEventListener('click', () => this.clearDestinationFloors());
        
        // Reset button
        this.resetBtn.addEventListener('click', () => this.resetSystem());
        
        // Log controls
        this.exportLogBtn.addEventListener('click', () => this.exportLogToPDF());
        this.clearLogBtn.addEventListener('click', () => this.clearLog());
        
        // Emergency reset
        this.emergencyResetBtn.addEventListener('click', () => this.resetSystem());
        
        // Weight input validation
        this.weightInput.addEventListener('input', () => this.validateWeightInput());
        
        // Voice recognition
        this.initializeVoiceRecognition();
    }

    switchInputMode(mode) {
        this.inputMode = mode;
        
        // Update UI
        this.modeButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
        
        switch(mode) {
            case 'manual':
                this.weightInput.style.display = 'block';
                this.aiPrediction.style.display = 'none';
                break;
            case 'camera':
                this.weightInput.style.display = 'none';
                this.aiPrediction.style.display = 'block';
                this.simulateAICamera();
                break;
            case 'voice':
                this.weightInput.style.display = 'none';
                this.aiPrediction.style.display = 'none';
                this.startVoiceRecognition();
                break;
        }
        
        this.logMessage(`Chuyển sang chế độ: ${this.getModeName(mode)}`, 'system');
    }

    getModeName(mode) {
        const names = {
            manual: 'Nhập Thủ Công',
            camera: 'AI Camera',
            voice: 'Voice Control'
        };
        return names[mode] || mode;
    }

    simulateAICamera() {
        // Simulate AI weight prediction based on camera
        const predictedWeight = Math.floor(Math.random() * 80) + 50; // 50-130 kg
        this.aiPredictions.weightPrediction = predictedWeight;
        this.predictedWeight.textContent = predictedWeight;
        
        this.logMessage(`AI Camera: Phân tích hình ảnh hoàn tất. Dự đoán cân nặng: ${predictedWeight} kg`, 'system');
    }

    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'vi-VN';
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceCommand(transcript);
            };
            
            this.recognition.onerror = (event) => {
                this.logMessage(`Lỗi voice recognition: ${event.error}`, 'error');
            };
        }
    }

    startVoiceRecognition() {
        if (this.recognition) {
            this.recognition.start();
            this.logMessage('Đang lắng nghe... Hãy nói cân nặng của bạn', 'system');
        } else {
            this.logMessage('Voice recognition không được hỗ trợ trên trình duyệt này', 'error');
        }
    }

    // FIXED: Improve regex cho voice
    processVoiceCommand(transcript) {
        const weightMatch = transcript.match(/(\d+)\s*(kg|kilo|kí|kilos?)?/i);
        if (weightMatch) {
            const weight = parseInt(weightMatch[1]);
            if (weight >= 1 && weight <= 200) {
                this.weightInput.value = weight;
                this.addPerson();
                this.logMessage(`Voice command: Thêm người ${weight} kg`, 'success');
            } else {
                this.logMessage('Voice command: Cân nặng không hợp lệ', 'error');
            }
        } else {
            this.logMessage('Voice command: Không hiểu lệnh', 'error');
        }
    }

    validateWeightInput() {
        const value = parseFloat(this.weightInput.value);
        if (this.weightInput.value && (isNaN(value) || value <= 0 || value > 200)) {
            this.showError('Vui lòng nhập số từ 1-200 kg');
            return false;
        }
        this.clearError();
        return true;
    }

    // FIXED: addPerson với maxPeople và dest assign
    addPerson() {
        if (this.isMoving) {
            this.showError('Không thể thêm người khi thang máy đang di chuyển');
            this.logMessage('Không thể thêm người khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        let weight;
        
        if (this.inputMode === 'camera') {
            weight = this.aiPredictions.weightPrediction;
        } else {
            weight = parseFloat(this.weightInput.value);
        }
        
        // FIXED: Thêm check max people
        if (this.people.length >= this.maxPeople) {
            this.showError('Đã đạt giới hạn số người (15 người)');
            return;
        }
        
        // Validate input
        if (!weight || weight <= 0 || weight > 200) {
            this.showError('Vui lòng nhập cân nặng hợp lệ (1-200 kg)');
            return;
        }
        
        // Check overload risk
        if (this.currentWeight + weight > this.maxWeight) {
            this.showError(`Không thể thêm! Sẽ quá tải ${this.currentWeight + weight - this.maxWeight} kg`);
            this.logMessage(`Rủi ro: Quá tải ${this.currentWeight + weight - this.maxWeight} kg! Thang máy không đóng cửa.`, 'error');
            this.updateSensorStatus('weight', 'danger');
            return;
        }
        
        // FIXED: Assign random dest nếu destinationFloors có sẵn
        const dest = this.destinationFloors.length > 0 ? 
                     this.destinationFloors[Math.floor(Math.random() * this.destinationFloors.length)] : null;
        
        // Add person with dest
        const personId = Date.now() + Math.random();
        this.people.push({ id: personId, weight: weight, dest: dest });
        this.currentWeight += weight;
        
        this.logMessage(`Người mới vào với cân nặng ${weight} kg. Tổng hiện tại: ${this.currentWeight} kg. Còn chứa: ${this.maxWeight - this.currentWeight} kg.`, 'success');
        
        // Update analytics
        this.updateAnalyticsData();
        
        this.weightInput.value = '';
        this.updateDisplay();
        this.updatePeopleList();
        this.updateSensorStatus('weight', 'safe');
        this.updateButtonStates();
        this.clearError();
        
        // Play sound effect
        this.playSound('ding');
        
        // Simulate AI camera again if in camera mode
        if (this.inputMode === 'camera') {
            setTimeout(() => this.simulateAICamera(), 1000);
        }
    }

    // FIXED: removePerson handle dest (nhưng không cần, vì dest chỉ dùng ở drop)
    removePerson(personId) {
        if (this.isMoving) {
            this.logMessage('Không thể xóa người khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        const personIndex = this.people.findIndex(p => p.id === personId);
        if (personIndex === -1) return;
        
        const person = this.people[personIndex];
        this.people.splice(personIndex, 1);
        this.currentWeight -= person.weight;
        
        this.logMessage(`Người có cân nặng ${person.weight} kg đã ra khỏi thang máy. Tổng hiện tại: ${this.currentWeight} kg.`, 'success');
        
        this.updateDisplay();
        this.updatePeopleList();
        this.updateAnalyticsData();
        this.updateButtonStates();
        
        // Play sound effect
        this.playSound('ding');
    }

    clearPickupFloors() {
        if (this.isMoving) {
            this.showError('Không thể xóa khi thang máy đang di chuyển');
            return;
        }
        
        if (this.pickupFloors.length === 0) {
            this.showError('Không có tầng đón nào để xóa');
            return;
        }
        
        // Clear all pickup floors
        this.pickupFloors = [];
        this.pickupButtons.forEach(btn => btn.classList.remove('selected'));
        this.updateFloorDisplays();
        this.updateButtonStates();
        this.clearError();
        
        this.logMessage('Đã xóa tất cả tầng đón', 'system');
    }

    clearDestinationFloors() {
        if (this.isMoving) {
            this.showError('Không thể xóa khi thang máy đang di chuyển');
            return;
        }
        
        if (this.destinationFloors.length === 0) {
            this.showError('Không có tầng đi nào để xóa');
            return;
        }
        
        // Clear all destination floors
        this.destinationFloors = [];
        this.destinationButtons.forEach(btn => btn.classList.remove('selected'));
        this.updateFloorDisplays();
        this.updateButtonStates();
        this.clearError();
        
        this.logMessage('Đã xóa tất cả tầng đi', 'system');
    }

    // FIXED: startPickup với overload estimate, dest assign, check closeDoors
    async startPickup() {
        if (this.isMoving || this.pickupFloors.length === 0) return;
        
        // Confirmation dialog
        if (!confirm(`Xác nhận đón khách từ ${this.pickupFloors.length} tầng: ${this.pickupFloors.join(', ')}?`)) {
            this.logMessage('Hủy bỏ đón khách', 'system');
            return;
        }
        
        this.isMoving = true;
        this.updateButtonStates();
        
        this.logMessage('Bắt đầu đón khách từ các tầng đã chọn...', 'system');
        
        // Sort pickup floors by distance from current floor
        const sortedPickupFloors = this.pickupFloors.sort((a, b) => 
            Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor)
        );
        
        for (const floor of sortedPickupFloors) {
            if (floor === this.currentFloor) {
                // Handle current floor pickup
                this.logMessage(`Đón khách tại tầng hiện tại ${floor}`, 'success');
                await this.openDoors();
                
                // FIXED: Estimate num people dựa trên capacity
                const maxCanAdd = Math.min(Math.floor((this.maxWeight - this.currentWeight) / 70), 3); // Avg 70kg/person
                const peopleGettingOn = Math.floor(Math.random() * maxCanAdd) + 1; // 1-maxCanAdd
                let added = 0;
                for (let i = 0; i < peopleGettingOn; i++) {
                    const weight = Math.floor(Math.random() * 60) + 50; // 50-110 kg
                    if (this.addPersonWithWeight(weight)) added++;
                    else break;
                }
                this.logMessage(`Đón ${added} khách tại tầng ${floor}`, 'success');
                
                await this.delay(2000); // Wait for people to get on
                const closed = await this.closeDoors();
                if (!closed) break; // FIXED: Stop nếu door fail
            } else {
                // Handle other floors
                const moved = await this.moveToFloor(floor);
                if (!moved) break; // FIXED: Stop nếu move fail
                await this.openDoors();
                this.logMessage(`Đã đến tầng ${floor} để đón khách`, 'success');
                
                const maxCanAdd = Math.min(Math.floor((this.maxWeight - this.currentWeight) / 70), 3);
                const peopleGettingOn = Math.floor(Math.random() * maxCanAdd) + 1;
                let added = 0;
                for (let i = 0; i < peopleGettingOn; i++) {
                    const weight = Math.floor(Math.random() * 60) + 50;
                    if (this.addPersonWithWeight(weight)) added++;
                    else break;
                }
                this.logMessage(`Đón ${added} khách tại tầng ${floor}`, 'success');
                
                await this.delay(2000); // Wait for people to get on
                const closed = await this.closeDoors();
                if (!closed) break;
            }
            // Update displays after each floor
            this.updateDisplay();
            this.updatePeopleList();
            this.updateAnalyticsData();
        }
        
        // Clear pickup floors
        this.pickupFloors = [];
        this.pickupButtons.forEach(btn => btn.classList.remove('selected'));
        this.updateFloorDisplays();
        
        this.isMoving = false;
        this.updateButtonStates();
        
        this.logMessage('Hoàn thành đón khách. Sẵn sàng di chuyển đến tầng đi.', 'success');
    }

    // FIXED: Full implement startContinuousTrip với dest logic, check closeDoors
    async startContinuousTrip() {
        if (this.isMoving || (this.pickupFloors.length === 0 && this.destinationFloors.length === 0)) return;
        
        // Confirmation dialog
        const totalFloors = [...new Set([...this.pickupFloors, ...this.destinationFloors])].sort();
        if (!confirm(`Xác nhận chuyến đi liên tục qua ${totalFloors.length} tầng: ${totalFloors.join(', ')}?`)) {
            this.logMessage('Hủy bỏ chuyến đi', 'system');
            return;
        }
        
        // Safety check
        if (!this.performSafetyCheck()) return;
        
        this.isMoving = true;
        this.updateButtonStates();
        
        this.logMessage(`Bắt đầu chuyến đi liên tục qua các tầng: ${totalFloors.join(', ')}`, 'system');
        
        for (const floor of totalFloors) {
            if (floor === this.currentFloor) {
                // Handle current floor
                this.logMessage(`Xử lý tại tầng hiện tại ${floor}`, 'success');
                await this.openDoors();
                
                // FIXED: Pickup với dest assign
                if (this.pickupFloors.includes(floor)) {
                    const maxCanAdd = Math.min(Math.floor((this.maxWeight - this.currentWeight) / 70), 3);
                    const peopleGettingOn = Math.floor(Math.random() * maxCanAdd) + 1;
                    let added = 0;
                    for (let i = 0; i < peopleGettingOn; i++) {
                        const weight = Math.floor(Math.random() * 60) + 50;
                        if (this.addPersonWithWeight(weight)) added++;
                        else break;
                    }
                    this.logMessage(`Đón ${added} khách tại tầng ${floor}`, 'success');
                }
                
                // FIXED: Drop chỉ người có dest == floor
                const peopleToDrop = this.people.filter(p => p.dest === floor);
                peopleToDrop.forEach(person => {
                    const index = this.people.findIndex(p => p.id === person.id);
                    this.people.splice(index, 1);
                    this.currentWeight -= person.weight;
                    this.logMessage(`Khách xuống tầng ${floor}: ${person.weight} kg`, 'success');
                });
                if (peopleToDrop.length === 0) this.logMessage(`Không có khách xuống tầng ${floor}`, 'system');
                
                await this.delay(2000);
                const closed = await this.closeDoors();
                if (!closed) break;
            } else {
                // Move to other floors
                const moved = await this.moveToFloor(floor);
                if (!moved) break;
                await this.openDoors();
                this.logMessage(`Đã đến tầng ${floor}`, 'success');
                
                // FIXED: Pickup
                if (this.pickupFloors.includes(floor)) {
                    const maxCanAdd = Math.min(Math.floor((this.maxWeight - this.currentWeight) / 70), 3);
                    const peopleGettingOn = Math.floor(Math.random() * maxCanAdd) + 1;
                    let added = 0;
                    for (let i = 0; i < peopleGettingOn; i++) {
                        const weight = Math.floor(Math.random() * 60) + 50;
                        if (this.addPersonWithWeight(weight)) added++;
                        else break;
                    }
                    this.logMessage(`Đón ${added} khách tại tầng ${floor}`, 'success');
                }
                
                // FIXED: Drop
                const peopleToDrop = this.people.filter(p => p.dest === floor);
                peopleToDrop.forEach(person => {
                    const index = this.people.findIndex(p => p.id === person.id);
                    this.people.splice(index, 1);
                    this.currentWeight -= person.weight;
                    this.logMessage(`Khách xuống tầng ${floor}: ${person.weight} kg`, 'success');
                });
                if (peopleToDrop.length === 0) this.logMessage(`Không có khách xuống tầng ${floor}`, 'system');
                
                await this.delay(2000);
                const closed = await this.closeDoors();
                if (!closed) break;
            }
            
            // Update displays after each floor
            this.updateDisplay();
            this.updatePeopleList();
            this.updateAnalyticsData();
        }
        
        // Clear all floors
        this.pickupFloors = [];
        this.destinationFloors = [];
        this.pickupButtons.forEach(btn => btn.classList.remove('selected'));
        this.destinationButtons.forEach(btn => btn.classList.remove('selected'));
        this.updateFloorDisplays();
        
        this.isMoving = false;
        this.updateButtonStates();
        this.totalTrips++;
        
        // FIXED: Dynamic efficiency
        this.efficiencyScore = Math.max(85, 100 - (this.energyConsumption * 0.5 + (this.currentWeight > 900 ? 10 : 0)));
        this.updateHeaderStats();
        
        this.logMessage('Hoàn thành chuyến đi liên tục. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
        
        // Play arrival sound
        this.playSound('arrival');
    }

    reduceWeight() {
        if (this.isMoving) {
            this.logMessage('Không thể giảm cân khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        if (this.people.length === 0) {
            this.logMessage('Không có ai trong thang máy để giảm cân', 'warning');
            return;
        }
        
        // Remove a random person
        const randomIndex = Math.floor(Math.random() * this.people.length);
        const removedPerson = this.people[randomIndex];
        this.people.splice(randomIndex, 1);
        this.currentWeight -= removedPerson.weight;
        
        this.logMessage(`Người có cân nặng ${removedPerson.weight} kg đã ra khỏi thang máy. Còn lại ${this.people.length} người.`, 'success');
        
        this.updateDisplay();
        this.updatePeopleList();
        this.updateAnalyticsData();
        this.updateButtonStates();
        
        // Play sound effect
        this.playSound('ding');
    }

    // FIXED: addPersonWithWeight với maxPeople, dest, return bool
    addPersonWithWeight(weight, possibleDest = null) {
        // FIXED: Check overload và maxPeople
        if (this.currentWeight + weight > this.maxWeight) {
            this.logMessage(`Rủi ro: Không thể đón thêm khách! Sẽ quá tải ${this.currentWeight + weight - this.maxWeight} kg`, 'error');
            return false;
        }
        if (this.people.length >= this.maxPeople) {
            this.logMessage('Rủi ro: Đã đầy người, không đón thêm', 'error');
            return false;
        }
        
        const personId = Date.now() + Math.random();
        // FIXED: Assign dest
        const dest = possibleDest || (this.destinationFloors.length > 0 ? 
                     this.destinationFloors[Math.floor(Math.random() * this.destinationFloors.length)] : null);
        this.people.push({ id: personId, weight: weight, dest: dest });
        this.currentWeight += weight;
        
        this.logMessage(`Khách lên tầng ${this.currentFloor}: ${weight} kg. Tổng: ${this.currentWeight} kg`, 'success');
        
        this.updateDisplay();
        this.updatePeopleList();
        this.updateAnalyticsData();
        this.updateButtonStates();
        return true;
    }

    // FIXED: moveToFloor return bool, check closeDoors
    async moveToFloor(targetFloor) {
        if (targetFloor === this.currentFloor) return true;
        
        this.targetFloor = targetFloor;
        
        // FIXED: Check closeDoors
        if (this.doorsOpen) {
            const closed = await this.closeDoors();
            if (!closed) return false;
        }
        
        const direction = targetFloor > this.currentFloor ? 'up' : 'down';
        this.logMessage(`Di chuyển từ tầng ${this.currentFloor} đến tầng ${targetFloor} (${direction === 'up' ? 'lên' : 'xuống'})`, 'system');
        
        // FIXED: Simulate return bool
        const success = await this.simulateAdvancedMovement();
        if (!success) return false;
        
        this.currentFloor = targetFloor;
        
        // Update display with current weight
        this.updateDisplay();
        this.logMessage(`Đã đến tầng ${this.currentFloor}. Cân nặng hiện tại: ${this.currentWeight} kg (${this.people.length} người)`, 'success');
        return true;
    }

    selectPickupFloor(floor) {
        if (this.isMoving) {
            this.showError('Không thể chọn tầng khi thang máy đang di chuyển');
            this.logMessage('Không thể chọn tầng khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        // Allow selecting current floor for pickup (people might be waiting)
        const selectedBtn = document.querySelector(`.pickup-btn[data-floor="${floor}"]`);
        
        if (this.pickupFloors.includes(floor)) {
            // Remove from pickup floors
            this.pickupFloors = this.pickupFloors.filter(f => f !== floor);
            selectedBtn.classList.remove('selected');
            this.logMessage(`Bỏ chọn tầng đón: ${floor}`, 'system');
        } else {
            // Add to pickup floors
            this.pickupFloors.push(floor);
            selectedBtn.classList.add('selected');
            this.logMessage(`Chọn tầng đón: ${floor}`, 'system');
        }
        
        this.updateFloorDisplays();
        this.updateButtonStates();
        this.clearError();
        
        this.logMessage(`Tổng tầng đón: ${this.pickupFloors.length > 0 ? this.pickupFloors.join(', ') : 'Chưa chọn'}`, 'system');
    }

    selectDestinationFloor(floor) {
        if (this.isMoving) {
            this.showError('Không thể chọn tầng khi thang máy đang di chuyển');
            this.logMessage('Không thể chọn tầng khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        // Allow selecting current floor for destination (people might want to go to same floor)
        const selectedBtn = document.querySelector(`.destination-btn[data-floor="${floor}"]`);
        
        if (this.destinationFloors.includes(floor)) {
            // Remove from destination floors
            this.destinationFloors = this.destinationFloors.filter(f => f !== floor);
            selectedBtn.classList.remove('selected');
            this.logMessage(`Bỏ chọn tầng đi: ${floor}`, 'system');
        } else {
            // Add to destination floors
            this.destinationFloors.push(floor);
            selectedBtn.classList.add('selected');
            this.logMessage(`Chọn tầng đi: ${floor}`, 'system');
        }
        
        this.updateFloorDisplays();
        this.updateButtonStates();
        this.clearError();
        
        this.logMessage(`Tổng tầng đi: ${this.destinationFloors.length > 0 ? this.destinationFloors.join(', ') : 'Chưa chọn'}`, 'system');
    }

    updateFloorDisplays() {
        // Update both floor displays to ensure consistency
        this.currentFloorDisplay.textContent = this.currentFloor; // Main floor display in cabin
        this.floorStatusDisplay.textContent = this.currentFloor; // Status panel display
        this.pickupFloorsDisplay.textContent = this.pickupFloors.length > 0 ? this.pickupFloors.join(', ') : 'Chưa chọn';
        this.destinationFloorsDisplay.textContent = this.destinationFloors.length > 0 ? this.destinationFloors.join(', ') : 'Chưa chọn';
        
        // Update selection counts
        this.pickupCount.textContent = `(${this.pickupFloors.length})`;
        this.destinationCount.textContent = `(${this.destinationFloors.length})`;
        
        // Update clear buttons
        this.clearPickupBtn.disabled = this.pickupFloors.length === 0 || this.isMoving;
        this.clearDestinationBtn.disabled = this.destinationFloors.length === 0 || this.isMoving;
    }

    updateButtonStates() {
        // Enable pickup button if there are pickup floors and not moving
        this.pickupBtn.disabled = this.pickupFloors.length === 0 || this.isMoving;
        
        // Enable go button if there are destination floors and people in elevator and not moving
        const canGo = this.destinationFloors.length > 0 && this.people.length > 0 && !this.isMoving;
        this.goBtn.disabled = !canGo;
        this.smartGoBtn.disabled = !canGo;
        
        // Enable continuous trip button if there are any floors selected and not moving
        const canContinuousTrip = (this.pickupFloors.length > 0 || this.destinationFloors.length > 0) && !this.isMoving;
        this.continuousTripBtn.disabled = !canContinuousTrip;
        
        // Enable reduce weight button if there are people in elevator and not moving
        this.reduceWeightBtn.disabled = this.people.length === 0 || this.isMoving;
        
        // Disable input when moving
        this.weightInput.disabled = this.isMoving;
        this.addPersonBtn.disabled = this.isMoving;
        
        // Update button text based on state
        if (this.isMoving) {
            this.pickupBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
            this.goBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
            this.continuousTripBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
            this.smartGoBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
            this.reduceWeightBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
            this.addPersonBtn.innerHTML = '<i class="fas fa-lock"></i> Đang Di Chuyển';
        } else {
            this.pickupBtn.innerHTML = '<i class="fas fa-hand-paper"></i> Đón Khách';
            
            // Update go button text based on conditions
            if (this.people.length === 0) {
                this.goBtn.innerHTML = '<i class="fas fa-exclamation"></i> Cần Có Người';
                this.smartGoBtn.innerHTML = '<i class="fas fa-exclamation"></i> Cần Có Người';
            } else if (this.destinationFloors.length === 0) {
                this.goBtn.innerHTML = '<i class="fas fa-exclamation"></i> Chọn Tầng Đi';
                this.smartGoBtn.innerHTML = '<i class="fas fa-exclamation"></i> Chọn Tầng Đi';
            } else {
                this.goBtn.innerHTML = '<i class="fas fa-play"></i> Đi';
                this.smartGoBtn.innerHTML = '<i class="fas fa-magic"></i> AI Optimize';
            }
            
            // Update continuous trip button text
            if (this.pickupFloors.length === 0 && this.destinationFloors.length === 0) {
                this.continuousTripBtn.innerHTML = '<i class="fas fa-exclamation"></i> Chọn Tầng';
            } else {
                this.continuousTripBtn.innerHTML = '<i class="fas fa-route"></i> Chuyến Đi Liên Tục';
            }
            
            this.reduceWeightBtn.innerHTML = '<i class="fas fa-minus"></i> Giảm Cân';
            this.addPersonBtn.innerHTML = '<i class="fas fa-plus"></i> Thêm Người';
        }
    }

    // FIXED: startMovement với dest drop, check closeDoors, dynamic efficiency
    async startMovement() {
        if (this.isMoving || this.destinationFloors.length === 0 || this.people.length === 0) return;
        
        // Confirmation dialog
        if (!confirm(`Xác nhận di chuyển đến ${this.destinationFloors.length} tầng: ${this.destinationFloors.join(', ')}?`)) {
            this.logMessage('Hủy bỏ di chuyển', 'system');
            return;
        }
        
        // Safety check before movement
        if (!this.performSafetyCheck()) return;
        
        this.isMoving = true;
        this.updateButtonStates();
        
        this.logMessage('Bắt đầu di chuyển đến các tầng đi...', 'system');
        
        // Sort destination floors by distance from current floor
        const sortedDestinationFloors = this.destinationFloors.sort((a, b) => 
            Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor)
        );
        
        for (const floor of sortedDestinationFloors) {
            if (floor === this.currentFloor) {
                // Handle current floor delivery
                this.logMessage(`Trả khách tại tầng hiện tại ${floor}`, 'success');
                await this.openDoors();
                
                // FIXED: Drop chỉ người có dest == floor
                const peopleToDrop = this.people.filter(p => p.dest === floor);
                peopleToDrop.forEach(person => {
                    const index = this.people.findIndex(p => p.id === person.id);
                    this.people.splice(index, 1);
                    this.currentWeight -= person.weight;
                    this.logMessage(`Khách xuống tầng ${floor}: ${person.weight} kg`, 'success');
                });
                if (peopleToDrop.length === 0) this.logMessage(`Không có khách xuống tầng ${floor}`, 'system');
                
                await this.delay(2000); // Wait for people to get off
                const closed = await this.closeDoors();
                if (!closed) break;
                
                this.updateDisplay();
                this.updatePeopleList();
                this.updateAnalyticsData();
            } else {
                // Handle other floors
                const moved = await this.moveToFloor(floor);
                if (!moved) break;
                await this.openDoors();
                this.logMessage(`Đã đến tầng ${floor} để trả khách`, 'success');
                
                // FIXED: Drop
                const peopleToDrop = this.people.filter(p => p.dest === floor);
                peopleToDrop.forEach(person => {
                    const index = this.people.findIndex(p => p.id === person.id);
                    this.people.splice(index, 1);
                    this.currentWeight -= person.weight;
                    this.logMessage(`Khách xuống tầng ${floor}: ${person.weight} kg`, 'success');
                });
                if (peopleToDrop.length === 0) this.logMessage(`Không có khách xuống tầng ${floor}`, 'system');
                
                await this.delay(2000); // Wait for people to get off
                const closed = await this.closeDoors();
                if (!closed) break;
                
                this.updateDisplay();
                this.updatePeopleList();
                this.updateAnalyticsData();
            }
        }
        
        // Clear destination floors
        this.destinationFloors = [];
        this.destinationButtons.forEach(btn => btn.classList.remove('selected'));
        this.updateFloorDisplays();
        
        this.isMoving = false;
        this.updateButtonStates();
        this.totalTrips++;
        
        // FIXED: Dynamic efficiency
        this.efficiencyScore = Math.max(85, 100 - (this.energyConsumption * 0.5 + (this.currentWeight > 900 ? 10 : 0)));
        this.updateHeaderStats();
        
        this.logMessage('Hoàn thành chuyến đi. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
        
        // Play arrival sound
        this.playSound('arrival');
    }

    async startSmartMovement() {
        if (this.isMoving || this.destinationFloors.length === 0 || this.people.length === 0) return;
        
        this.logMessage('AI đang tối ưu hóa lộ trình di chuyển...', 'system');
        
        // AI optimization simulation
        const optimization = this.calculateAIOptimization();
        this.logMessage(`AI Optimization: Tiết kiệm ${optimization.energySaved}% năng lượng, giảm ${optimization.timeSaved}s thời gian`, 'success');
        
        // Apply AI optimization - use the same logic as startMovement but with AI benefits
        await this.startMovement();
    }

    calculateAIOptimization() {
        // Simulate AI calculations
        const energySaved = Math.floor(Math.random() * 15) + 5; // 5-20%
        const timeSaved = Math.floor(Math.random() * 3) + 1; // 1-4 seconds
        
        this.aiPredictions.energyOptimization = energySaved;
        
        return { energySaved, timeSaved };
    }

    // FIXED: simulateAdvancedMovement return bool, update currentFloor từng step
    async simulateAdvancedMovement() {
        const totalFloors = Math.abs(this.targetFloor - this.currentFloor);
        const direction = this.targetFloor > this.currentFloor ? 1 : -1;
        
        // Calculate energy consumption based on weight and distance
        const baseEnergy = totalFloors * 0.5; // Base energy per floor
        const weightFactor = this.currentWeight / this.maxWeight;
        const totalEnergy = baseEnergy * (1 + weightFactor * 0.5);
        
        this.energyConsumption += totalEnergy;
        
        for (let i = 1; i <= totalFloors; i++) {
            const intermediateFloor = this.currentFloor + (direction * i);
            
            // Check for random motor failure risk (reduced with AI)
            const failureRisk = this.currentWeight > 900 ? 0.05 : 0.01; // Reduced from 10% to 5%
            if (Math.random() < failureRisk) {
                this.handleMotorFailure(intermediateFloor);
                return false; // FIXED: Return fail
            }
            
            // FIXED: Update currentFloor từng step cho consistency
            this.currentFloor = intermediateFloor;
            this.currentFloorDisplay.textContent = intermediateFloor;
            
            // Simulate realistic physics
            const acceleration = this.calculateAcceleration(i, totalFloors);
            const speed = this.calculateSpeed(acceleration);
            
            // Log intermediate step with physics data and current weight
            this.logMessage(`Tầng ${intermediateFloor} - Tốc độ: ${speed.toFixed(1)} m/s, Gia tốc: ${acceleration.toFixed(2)} m/s², Cân nặng: ${this.currentWeight} kg`, 'system');
            
            // Update sensors during movement
            this.updateMovementSensors();
            
            // Update weight display during movement
            this.weightValue.textContent = this.currentWeight;
            this.peopleCount.textContent = this.people.length;
            
            // Wait for movement time (realistic timing)
            await this.delay(800 + Math.random() * 400);
        }
        return true; // FIXED: Success
    }

    calculateAcceleration(step, totalSteps) {
        // Realistic acceleration curve
        if (step <= totalSteps * 0.3) {
            return 1.2; // Acceleration phase
        } else if (step >= totalSteps * 0.7) {
            return -1.0; // Deceleration phase
        } else {
            return 0; // Constant speed phase
        }
    }

    calculateSpeed(acceleration) {
        // Simple speed calculation
        return Math.max(0, 2.5 + acceleration * 0.5);
    }

    updateMovementSensors() {
        // Simulate sensor changes during movement
        this.sensors.vibration.value = 0.2 + Math.random() * 0.3;
        this.sensors.temperature.value = 22 + Math.random() * 2;
        
        // Update sensor displays
        this.updateSensorDisplays();
    }

    // FIXED: closeDoors return true/false, set doorsOpen chỉ khi success
    async closeDoors() {
        this.logMessage('Kiểm tra weight sensor: OK. Đóng cửa.', 'system');
        
        // Check for door malfunction risk (reduced with AI)
        const doorRisk = this.currentWeight > 950 ? 0.02 : 0.005; // Reduced from 5% to 2%
        if (Math.random() < doorRisk) {
            this.handleDoorMalfunction();
            return false;
        }
        
        this.elevatorCabin.classList.remove('doors-open');
        this.doorsOpen = false; // FIXED: Set chỉ khi success
        
        await this.delay(800);
        return true;
    }

    async openDoors() {
        this.elevatorCabin.classList.add('doors-open');
        this.doorsOpen = true;
        await this.delay(800);
    }

    performSafetyCheck() {
        // Check overload
        if (this.currentWeight > this.maxWeight) {
            this.logMessage('Rủi ro: Quá tải! Không thể vận hành.', 'error');
            this.updateSensorStatus('weight', 'danger');
            this.showEmergency('Quá tải! Vui lòng giảm số người trong thang máy.');
            return false;
        }
        
        // Check system failure (reduced with AI)
        if (Math.random() < 0.005) { // Reduced from 2% to 0.5%
            this.handleSystemFailure();
            return false;
        }
        
        return true;
    }

    handleMotorFailure(floor) {
        this.logMessage(`Rủi ro: Motor gặp vấn đề do tải nặng → Dừng khẩn cấp tại tầng ${floor}.`, 'error');
        this.updateSensorStatus('vibration', 'danger');
        this.showEmergency('Motor gặp sự cố! Gọi cứu hộ (mô phỏng). Reset thang máy để tiếp tục.');
        this.isMoving = false;
    }

    handleDoorMalfunction() {
        this.logMessage('Rủi ro: Cửa không đóng do an toàn. Không di chuyển.', 'error');
        this.updateSensorStatus('power', 'warning');
        this.showEmergency('Cửa không đóng được! Kiểm tra sensor và thử đóng cửa thủ công.');
        this.isMoving = false;
    }

    handleSystemFailure() {
        this.logMessage('Rủi ro: Mất điện → Thang máy dừng đột ngột.', 'error');
        this.updateSensorStatus('power', 'danger');
        this.showEmergency('Mất điện! Sử dụng phanh khẩn cấp (auto). Chờ reset hoặc gọi kỹ thuật.');
        this.isMoving = false;
    }

    showEmergency(message) {
        this.emergencyMessage.textContent = message;
        this.emergencyPanel.style.display = 'flex';
        this.elevatorCabin.classList.add('elevator-shake');
    }

    // FIXED: resetSystem clear analytics, energy, etc.
    resetSystem() {
        // Reset all values
        this.currentWeight = 0;
        this.people = [];
        this.currentFloor = 1;
        this.targetFloor = 1;
        this.selectedFloor = null;
        this.isMoving = false;
        this.doorsOpen = true;
        this.energyConsumption = 0;
        this.efficiencyScore = 98.5; // FIXED: Reset dynamic
        this.totalTrips = 0;
        this.maintenanceDays = 15 * 30;
        
        // Reset realistic elevator system
        this.pickupFloors = [];
        this.destinationFloors = [];
        this.isPickingUp = false;
        this.isDelivering = false;
        this.currentTrip = null;
        
        // FIXED: Clear analytics
        this.analyticsData = {
            weightHistory: [],
            efficiencyHistory: [],
            energyHistory: [],
            tripHistory: []
        };
        this.updateCharts(); // FIXED: Update empty
        
        // Reset sensors
        this.sensors.weight.value = 0;
        this.sensors.weight.status = 'safe';
        
        // Reset UI
        this.elevatorCabin.classList.remove('doors-open', 'elevator-shake', 'elevator-moving');
        this.pickupButtons.forEach(btn => btn.classList.remove('selected'));
        this.destinationButtons.forEach(btn => btn.classList.remove('selected'));
        this.pickupBtn.disabled = true;
        this.goBtn.disabled = true;
        this.smartGoBtn.disabled = true;
        this.reduceWeightBtn.disabled = true;
        this.weightInput.value = '';
        this.clearError();
        this.emergencyPanel.style.display = 'none';
        
        // Update displays
        this.updateDisplay();
        this.updatePeopleList();
        this.updateSensorDisplays();
        this.updateAnalyticsData();
        
        this.logMessage('Hệ thống đã được reset. AI engine đang khởi động lại...', 'system');
    }

    updateDisplay() {
        // Update floor display
        this.currentFloorDisplay.textContent = this.currentFloor;
        
        // Update weight display
        this.weightValue.textContent = this.currentWeight;
        
        // Update people count
        this.peopleCount.textContent = this.people.length;
        
        // Update capacity bar
        const capacityPercent = (this.currentWeight / this.maxWeight) * 100;
        this.capacityFill.style.width = `${capacityPercent}%`;
        
        // Update capacity text
        const remaining = this.maxWeight - this.currentWeight;
        this.capacityText.textContent = remaining >= 0 ? 
            `Còn chứa: ${remaining} kg` : 
            `Quá tải: ${Math.abs(remaining)} kg`;
        
        // Update capacity bar color
        this.capacityFill.className = 'capacity-fill';
        if (capacityPercent > 90) {
            this.capacityFill.classList.add('danger');
        } else if (capacityPercent > 70) {
            this.capacityFill.classList.add('warning');
        }
        
        // Update floor displays
        this.updateFloorDisplays();
        
        // Update energy display
        this.updateEnergyDisplay();
        
        // Update header stats
        this.updateHeaderStats();
    }

    updateEnergyDisplay() {
        const energyPercent = Math.min((this.energyConsumption / 10) * 100, 100);
        this.energyFill.style.width = `${energyPercent}%`;
        this.energyConsumption.textContent = this.energyConsumption.toFixed(2);
        
        // Calculate efficiency (giữ nguyên, nhưng dynamic ở nơi khác)
        const efficiency = Math.max(100 - (this.energyConsumption * 2), 85);
        this.energyEfficiency.textContent = `${efficiency.toFixed(1)}%`;
    }

    // FIXED: updateHeaderStats dùng efficiencyScoreEl
    updateHeaderStats() {
        this.efficiencyScoreEl.textContent = `${this.efficiencyScore.toFixed(1)}%`;
    }

    // FIXED: updatePeopleList show dest
    updatePeopleList() {
        if (this.people.length === 0) {
            this.peopleList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-slash"></i>
                    <span>Chưa có ai trong thang máy</span>
                </div>
            `;
            return;
        }
        
        this.peopleList.innerHTML = this.people.map(person => `
            <div class="person-item">
                <div class="person-info">
                    <i class="fas fa-user"></i>
                    <span>Cân nặng: <span class="person-weight">${person.weight} kg</span></span>
                    ${person.dest ? `<span>Đích: Tầng ${person.dest}</span>` : ''}
                </div>
                <button class="remove-person" onclick="advancedElevatorSystem.removePerson(${person.id})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    updateSensorDisplays() {
        // Update sensor values
        this.weightSensorValue.textContent = `${this.sensors.weight.value} ${this.sensors.weight.unit}`;
        this.tempSensorValue.textContent = `${this.sensors.temperature.value}${this.sensors.temperature.unit}`;
        this.vibSensorValue.textContent = `${this.sensors.vibration.value}${this.sensors.vibration.unit}`;
        this.powerSensorValue.textContent = `${this.sensors.power.value}${this.sensors.power.unit}`;
        
        // Update sensor status
        this.updateSensorStatus('weight', this.sensors.weight.status);
        this.updateSensorStatus('temperature', this.sensors.temperature.status);
        this.updateSensorStatus('vibration', this.sensors.vibration.status);
        this.updateSensorStatus('power', this.sensors.power.status);
    }

    updateSensorStatus(sensorType, status) {
        this.sensors[sensorType].status = status;
        
        const statusElement = document.getElementById(`${sensorType}SensorStatus`);
        if (statusElement) {
            statusElement.className = `sensor-status ${status}`;
            statusElement.textContent = this.getStatusText(status);
        }
    }

    getStatusText(status) {
        const texts = {
            safe: 'Normal',
            warning: 'Warning',
            danger: 'Critical'
        };
        return texts[status] || 'Unknown';
    }

    startSensorSimulation() {
        // Simulate real-time sensor updates
        setInterval(() => {
            this.simulateSensorData();
            this.updateSensorDisplays();
            this.checkPredictiveMaintenance();
        }, 2000);
    }

    simulateSensorData() {
        // Simulate realistic sensor variations
        this.sensors.weight.value = this.currentWeight;
        
        // Temperature varies with load and movement
        const baseTemp = 22;
        const loadFactor = this.currentWeight / this.maxWeight;
        this.sensors.temperature.value = baseTemp + loadFactor * 3 + (Math.random() - 0.5) * 2;
        
        // Vibration increases with load
        this.sensors.vibration.value = 0.2 + loadFactor * 0.5 + (Math.random() - 0.5) * 0.3;
        
        // Power varies with load
        this.sensors.power.value = 380 + loadFactor * 20 + (Math.random() - 0.5) * 10;
        
        // Update sensor status based on values
        this.updateSensorStatusBasedOnValues();
    }

    updateSensorStatusBasedOnValues() {
        // Temperature check
        if (this.sensors.temperature.value > 28) {
            this.updateSensorStatus('temperature', 'warning');
        } else if (this.sensors.temperature.value > 30) {
            this.updateSensorStatus('temperature', 'danger');
        } else {
            this.updateSensorStatus('temperature', 'safe');
        }
        
        // Vibration check
        if (this.sensors.vibration.value > 0.8) {
            this.updateSensorStatus('vibration', 'warning');
        } else if (this.sensors.vibration.value > 1.2) {
            this.updateSensorStatus('vibration', 'danger');
        } else {
            this.updateSensorStatus('vibration', 'safe');
        }
        
        // Power check
        if (this.sensors.power.value < 370 || this.sensors.power.value > 390) {
            this.updateSensorStatus('power', 'warning');
        } else {
            this.updateSensorStatus('power', 'safe');
        }
    }

    // FIXED: checkPredictiveMaintenance random slow
    checkPredictiveMaintenance() {
        // FIXED: Random event thay vì -- fixed
        if (Math.random() < 0.01) { 
            this.maintenanceDays -= 1;
        }
        
        if (this.maintenanceDays <= 0) {
            this.maintenanceDays = 15 * 30; // Reset
            this.maintenanceAlert.style.display = 'block';
            this.logMessage('Cảnh báo: Cần bảo trì định kỳ trong 15 ngày tới', 'warning');
        } else if (this.maintenanceDays <= 3 * 30) {
            this.maintenanceAlert.style.display = 'block';
        } else {
            this.maintenanceAlert.style.display = 'none';
        }
    }

    updateAnalyticsData() {
        // Update analytics arrays
        const now = new Date();
        this.analyticsData.weightHistory.push({
            time: now,
            weight: this.currentWeight
        });
        
        this.analyticsData.efficiencyHistory.push({
            time: now,
            efficiency: this.efficiencyScore
        });
        
        this.analyticsData.energyHistory.push({
            time: now,
            energy: this.energyConsumption
        });
        
        // Keep only last 20 data points
        if (this.analyticsData.weightHistory.length > 20) {
            this.analyticsData.weightHistory.shift();
            this.analyticsData.efficiencyHistory.shift();
            this.analyticsData.energyHistory.shift();
        }
        
        // Update charts
        this.updateCharts();
    }

    initializeCharts() {
        // Initialize weight chart
        const weightCtx = document.getElementById('weightChart').getContext('2d');
        this.weightChart = new Chart(weightCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Weight (kg)',
                    data: [],
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1000
                    }
                }
            }
        });
        
        // Initialize efficiency chart
        const efficiencyCtx = document.getElementById('efficiencyChart').getContext('2d');
        this.efficiencyChart = new Chart(efficiencyCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Efficiency (%)',
                    data: [],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }

    updateCharts() {
        if (!this.weightChart || !this.efficiencyChart) return;
        
        // Update weight chart
        const weightLabels = this.analyticsData.weightHistory.map(item => 
            item.time.toLocaleTimeString()
        );
        const weightData = this.analyticsData.weightHistory.map(item => item.weight);
        
        this.weightChart.data.labels = weightLabels;
        this.weightChart.data.datasets[0].data = weightData;
        this.weightChart.update();
        
        // Update efficiency chart
        const efficiencyLabels = this.analyticsData.efficiencyHistory.map(item => 
            item.time.toLocaleTimeString()
        );
        const efficiencyData = this.analyticsData.efficiencyHistory.map(item => item.efficiency);
        
        this.efficiencyChart.data.labels = efficiencyLabels;
        this.efficiencyChart.data.datasets[0].data = efficiencyData;
        this.efficiencyChart.update();
    }

    exportLogToPDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('Elevator System Report', 20, 20);
        
        // Add timestamp
        doc.setFontSize(12);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);
        
        // Add system stats
        doc.setFontSize(14);
        doc.text('System Statistics:', 20, 50);
        doc.setFontSize(10);
        doc.text(`Total Weight: ${this.currentWeight} kg`, 20, 60);
        doc.text(`Energy Consumption: ${this.energyConsumption.toFixed(2)} kWh`, 20, 70);
        doc.text(`Total Trips: ${this.totalTrips}`, 20, 80);
        doc.text(`Efficiency Score: ${this.efficiencyScore}%`, 20, 90);
        
        // Add log entries
        doc.setFontSize(14);
        doc.text('Activity Log:', 20, 110);
        doc.setFontSize(8);
        
        const logEntries = Array.from(this.logContainer.children).slice(-20); // Last 20 entries
        let yPos = 120;
        
        logEntries.forEach(entry => {
            const text = entry.textContent.trim();
            if (text && yPos < 280) {
                doc.text(text.substring(0, 80), 20, yPos);
                yPos += 5;
            }
        });
        
        // Save PDF
        doc.save('elevator-report.pdf');
        this.logMessage('Báo cáo PDF đã được xuất thành công', 'success');
    }

    clearLog() {
        this.logContainer.innerHTML = `
            <div class="log-entry system">
                <i class="fas fa-info-circle"></i>
                <span>Log đã được xóa. Hệ thống AI tiếp tục hoạt động.</span>
                <span class="timestamp">${new Date().toLocaleTimeString()}</span>
            </div>
        `;
    }

    logMessage(message, type = 'system') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        
        const icon = this.getLogIcon(type);
        logEntry.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
            <span class="timestamp">${timestamp}</span>
        `;
        
        this.logContainer.appendChild(logEntry);
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }

    getLogIcon(type) {
        const icons = {
            system: 'fas fa-info-circle',
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            error: 'fas fa-times-circle'
        };
        return icons[type] || icons.system;
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';
    }

    clearError() {
        this.errorMessage.textContent = '';
        this.errorMessage.style.display = 'none';
    }

    playSound(type) {
        // Enhanced sound simulation using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            if (type === 'ding') {
                oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
            } else if (type === 'arrival') {
                oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.2);
            }
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            // Silent fail nếu AudioContext không hỗ trợ
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the advanced elevator system when page loads
let advancedElevatorSystem;
document.addEventListener('DOMContentLoaded', () => {
    advancedElevatorSystem = new AdvancedElevatorSystem();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey) {
        switch(e.key) {
            case 'r':
                e.preventDefault();
                advancedElevatorSystem.resetSystem();
                break;
            case 'Enter':
                e.preventDefault();
                advancedElevatorSystem.addPerson();
                break;
            case 's':
                e.preventDefault();
                if (!advancedElevatorSystem.smartGoBtn.disabled) {
                    advancedElevatorSystem.startSmartMovement();
                }
                break;
        }
    }
});