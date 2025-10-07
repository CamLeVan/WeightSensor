// script.js

class SmartElevatorSystem {
    constructor() {
        // Constants
        this.MAX_WEIGHT = 1000;
        this.MAX_PEOPLE = 15;
        this.FLOORS = [1, 2, 3, 4, 5];
        
        // Core state
        this.currentFloor = 1;
        this.currentWeight = 0;
        this.people = [];
        this.pendingPeople = [];
        this.isMoving = false;
        this.doorsOpen = true;
        
        // Input state
        this.selectedPickup = null;
        this.selectedDest = null;
        
        // System metrics
        this.energyConsumption = 0;
        this.totalTrips = 0;
        this.efficiencyScore = 98.5;
        
        // Sensors
        this.sensors = {
            weight: { value: 0, status: 'safe' },
            temperature: { value: 22, status: 'safe' },
            vibration: { value: 0.2, status: 'safe' },
            power: { value: 380, status: 'safe' }
        };
        
        // UI state
        this.errorMessage = '';
        this.logs = [];
        this.emergencyPanel = { show: false, message: '' };
        
        // Audio
        this.audioContext = null;
        
        this.initialize();
    }
    
    initialize() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Audio not supported');
        }
        
        this.initializeElements();
        this.bindEvents();
        this.startSensorSimulation();
        this.updateDisplay();
        this.addLog('Hệ thống đã được reset. AI engine đang khởi động lại...', 'system');
    }
    
    initializeElements() {
        // Header
        this.efficiencyScoreEl = document.getElementById('efficiencyScore');
        this.totalTripsEl = document.getElementById('totalTrips');
        
        // Cabin
        this.currentFloorEl = document.getElementById('currentFloor');
        this.doorsContainer = document.querySelector('.doors');
        this.doorStatus = document.getElementById('doorStatus');
        
        // Capacity
        this.currentWeightEl = document.getElementById('currentWeight');
        this.capacityFill = document.getElementById('capacityFill');
        this.capacityText = document.getElementById('capacityText');
        this.peopleCount = document.getElementById('peopleCount');
        
        // Add Person
        this.weightInput = document.getElementById('weightInput');
        this.errorMessageEl = document.getElementById('errorMessage');
        this.addPersonBtn = document.getElementById('addPersonBtn');
        
        // Pickup and Dest buttons
        this.pickupFloorsContainer = document.querySelector('.pickup-floors');
        this.destFloorsContainer = document.querySelector('.dest-floors');
        this.FLOORS.forEach(floor => {
            const pickupBtn = document.createElement('button');
            pickupBtn.textContent = floor;
            pickupBtn.dataset.floor = floor;
            pickupBtn.classList.add('pickup-btn');
            this.pickupFloorsContainer.appendChild(pickupBtn);
            
            const destBtn = document.createElement('button');
            destBtn.textContent = floor;
            destBtn.dataset.floor = floor;
            destBtn.classList.add('dest-btn');
            this.destFloorsContainer.appendChild(destBtn);
        });
        
        // Controls
        this.pickupBtn = document.getElementById('pickupBtn');
        this.goBtn = document.getElementById('goBtn');
        this.continuousBtn = document.getElementById('continuousBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // Lists
        this.pendingList = document.getElementById('pendingList');
        this.peopleList = document.getElementById('peopleList');
        this.floorSummary = document.getElementById('floorSummary');
        
        // Log
        this.logContainer = document.getElementById('logContainer');
        this.clearLogBtn = document.getElementById('clearLogBtn');
        
        // Energy
        this.energyConsumptionEl = document.getElementById('energyConsumption');
        this.energyFill = document.getElementById('energyFill');
        this.energyEfficiencyEl = document.getElementById('energyEfficiency');
        
        // Sensors
        this.sensorsList = document.getElementById('sensorsList');
        
        // Emergency
        this.emergencyPanel = document.getElementById('emergencyPanel');
        this.emergencyMessage = document.getElementById('emergencyMessage');
        this.emergencyResetBtn = document.getElementById('emergencyResetBtn');
    }
    
    bindEvents() {
        this.weightInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPerson();
        });
        
        this.pickupFloorsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('pickup-btn')) {
                this.selectPickup(parseInt(e.target.dataset.floor));
            }
        });
        
        this.destFloorsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('dest-btn')) {
                this.selectDest(parseInt(e.target.dataset.floor));
            }
        });
        
        this.addPersonBtn.addEventListener('click', () => this.addPerson());
        
        this.pickupBtn.addEventListener('click', () => this.startPickup());
        this.goBtn.addEventListener('click', () => this.startMovement());
        this.continuousBtn.addEventListener('click', () => this.startContinuousTrip());
        this.resetBtn.addEventListener('click', () => this.resetSystem());
        this.clearLogBtn.addEventListener('click', () => this.clearLogs());
        this.emergencyResetBtn.addEventListener('click', () => {
            this.emergencyPanel.style.display = 'none';
            this.resetSystem();
        });
    }
    
    selectPickup(floor) {
        if (this.isMoving) return;
        this.selectedPickup = floor;
        this.updatePickupButtons();
    }
    
    selectDest(floor) {
        if (this.isMoving) return;
        this.selectedDest = floor;
        this.updateDestButtons();
    }
    
    updatePickupButtons() {
        const buttons = this.pickupFloorsContainer.querySelectorAll('button');
        buttons.forEach(btn => {
            btn.classList.toggle('selected', parseInt(btn.dataset.floor) === this.selectedPickup);
        });
    }
    
    updateDestButtons() {
        const buttons = this.destFloorsContainer.querySelectorAll('button');
        buttons.forEach(btn => {
            btn.classList.toggle('selected', parseInt(btn.dataset.floor) === this.selectedDest);
        });
    }
    
    startSensorSimulation() {
        setInterval(() => {
            const loadFactor = this.currentWeight / this.MAX_WEIGHT;
            const newTemp = parseFloat((22 + loadFactor * 3 + (Math.random() - 0.5) * 2).toFixed(1));
            const newVib = parseFloat((0.2 + loadFactor * 0.5 + (Math.random() - 0.5) * 0.3).toFixed(2));
            const newPower = parseFloat((380 + loadFactor * 20 + (Math.random() - 0.5) * 10).toFixed(0));
            this.sensors = {
                weight: { value: this.currentWeight, status: this.currentWeight > 950 ? 'danger' : this.currentWeight > 700 ? 'warning' : 'safe' },
                temperature: { 
                    value: newTemp,
                    status: newTemp > 30 ? 'danger' : newTemp > 28 ? 'warning' : 'safe'
                },
                vibration: { 
                    value: newVib,
                    status: newVib > 1.2 ? 'danger' : newVib > 0.8 ? 'warning' : 'safe'
                },
                power: { 
                    value: newPower,
                    status: newPower < 370 || newPower > 390 ? 'warning' : 'safe'
                }
            };
            this.updateSensorsDisplay();
        }, 2000);
    }
    
    addLog(message, type = 'system') {
        const timestamp = new Date().toLocaleTimeString();
        this.logs.push({ message, type, timestamp });
        this.updateLogDisplay();
    }
    
    clearLogs() {
        this.logs = [];
        this.updateLogDisplay();
    }
    
    showError(msg) {
        this.errorMessageEl.textContent = msg;
        this.errorMessageEl.style.display = 'block';
        setTimeout(() => {
            this.errorMessageEl.style.display = 'none';
        }, 3000);
    }
    
    playSound(type) {
        if (!this.audioContext) return;
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            if (type === 'ding') {
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
            } else if (type === 'arrival') {
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 0.2);
            }
            
            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        } catch (e) {}
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    addPerson() {
        if (this.isMoving) {
            this.showError('Không thể thêm người khi thang máy đang di chuyển');
            return;
        }
        
        const weight = parseFloat(this.weightInput.value);
        
        if (!weight || weight <= 0 || weight > 200) {
            this.showError('Vui lòng nhập cân nặng hợp lệ (1-200 kg)');
            return;
        }
        
        if (!this.selectedPickup) {
            this.showError('Vui lòng chọn tầng đón');
            return;
        }
        
        if (!this.selectedDest) {
            this.showError('Vui lòng chọn tầng đi');
            return;
        }
        
        if (this.selectedPickup === this.selectedDest) {
            this.showError('Tầng đón và tầng đi không được trùng nhau');
            return;
        }
        
        if (this.people.length + this.pendingPeople.length >= this.MAX_PEOPLE) {
            this.showError(`Đã đạt giới hạn số người (${this.MAX_PEOPLE} người)`);
            return;
        }

        // New check for potential overload
        const sumPendingWeights = this.pendingPeople.reduce((sum, p) => sum + p.weight, 0);
        if (this.currentWeight + sumPendingWeights + weight > this.MAX_WEIGHT) {
            this.showError('Quá tải tiềm năng! Không thể thêm.');
            return;
        }
        
        const newPerson = {
            id: Date.now() + Math.random(),
            weight: weight,
            pickup: this.selectedPickup,
            dest: this.selectedDest
        };
        
        this.pendingPeople.push(newPerson);
        this.addLog(`Đăng ký chờ đón: ${weight} kg từ tầng ${this.selectedPickup} đến ${this.selectedDest}`, 'success');
        
        this.weightInput.value = '';
        this.selectedPickup = null;
        this.selectedDest = null;
        this.updatePickupButtons();
        this.updateDestButtons();
        this.updatePendingList();
        this.updateFloorSummary();
        this.updateButtonStates();
        
        this.playSound('ding');
    }
    
    removePerson(id, fromPending = false) {
        if (this.isMoving) {
            this.addLog('Không thể xóa người khi thang máy đang di chuyển', 'warning');
            return;
        }
        
        if (fromPending) {
            const index = this.pendingPeople.findIndex(p => p.id === id);
            if (index === -1) return;
            const person = this.pendingPeople[index];
            this.pendingPeople.splice(index, 1);
            this.addLog(`Hủy đăng ký chờ ${person.weight} kg từ tầng ${person.pickup}`, 'success');
        } else {
            const index = this.people.findIndex(p => p.id === id);
            if (index === -1) return;
            const person = this.people[index];
            this.people.splice(index, 1);
            this.currentWeight -= person.weight;
            this.addLog(`Người ${person.weight} kg đã ra khỏi thang máy. Còn lại ${this.people.length} người`, 'success');
        }
        this.updatePendingList();
        this.updatePeopleList();
        this.updateFloorSummary();
        this.updateDisplay();
        this.updateButtonStates();
        this.playSound('ding');
    }
    
    async moveToFloor(targetFloor) {
        if (targetFloor === this.currentFloor) return true;
        
        if (this.doorsOpen) {
            const closed = await this.closeDoors();
            if (!closed) return false;
        }
        
        const direction = targetFloor > this.currentFloor ? 'up' : 'down';
        this.addLog(`Di chuyển từ tầng ${this.currentFloor} đến tầng ${targetFloor} (${direction === 'lên' ? 'lên' : 'xuống'})`, 'system');
        
        const totalFloors = Math.abs(targetFloor - this.currentFloor);
        const moveDirection = targetFloor > this.currentFloor ? 1 : -1;
        
        const baseEnergy = totalFloors * 0.5;
        const weightFactor = this.currentWeight / this.MAX_WEIGHT;
        const totalEnergy = baseEnergy * (1 + weightFactor * 0.5);
        this.energyConsumption += totalEnergy;
        
        for (let i = 1; i <= totalFloors; i++) {
            const intermediateFloor = this.currentFloor + (moveDirection * i);
            
            const failureRisk = this.currentWeight > 900 ? 0.05 : 0.01;
            if (Math.random() < failureRisk) {
                this.handleMotorFailure(intermediateFloor);
                return false;
            }
            
            this.currentFloor = intermediateFloor;
            this.updateFloorDisplay();
            
            const speed = 2.5 + (Math.random() - 0.5);
            this.addLog(`Tầng ${intermediateFloor} - Tốc độ: ${speed.toFixed(1)} m/s, Cân nặng: ${this.currentWeight} kg`, 'system');
            
            await this.delay(800 + Math.random() * 400);
        }
        
        this.addLog(`Đã đến tầng ${targetFloor}. Cân nặng hiện tại: ${this.currentWeight} kg (${this.people.length} người)`, 'success');
        return true;
    }
    
    async closeDoors() {
        this.addLog('Kiểm tra weight sensor: OK. Đóng cửa.', 'system');
        
        const doorRisk = this.currentWeight > 950 ? 0.02 : 0.005;
        if (Math.random() < doorRisk) {
            this.handleDoorMalfunction();
            return false;
        }
        
        this.doorsOpen = false;
        this.updateDoorsDisplay();
        await this.delay(800);
        return true;
    }
    
    async openDoors() {
        this.doorsOpen = true;
        this.updateDoorsDisplay();
        await this.delay(800);
    }
    
    async startPickup() {
        const pickupFloors = [...new Set(this.pendingPeople.map(p => p.pickup))].sort();
        if (this.isMoving || pickupFloors.length === 0) return;
        
        if (!confirm(`Xác nhận đón khách từ ${pickupFloors.length} tầng: ${pickupFloors.join(', ')}?`)) {
            this.addLog('Hủy bỏ đón khách', 'system');
            return;
        }
        
        this.isMoving = true;
        this.updateButtonStates();
        this.addLog('Bắt đầu đón khách từ các tầng đã chọn...', 'system');
        
        const sorted = pickupFloors.sort((a, b) => Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor));
        
        for (const floor of sorted) {
            if (floor !== this.currentFloor) {
                const moved = await this.moveToFloor(floor);
                if (!moved) break;
            }
            
            await this.openDoors();
            this.addLog(`Đón khách tại tầng ${floor}`, 'success');
            
            const peopleToPickup = this.pendingPeople.filter(p => p.pickup === floor);
            if (peopleToPickup.length > 0) {
                let addedWeight = 0;
                const addedPeople = [];
                for (const person of peopleToPickup) {
                    if (this.currentWeight + addedWeight + person.weight <= this.MAX_WEIGHT && this.people.length + addedPeople.length + 1 <= this.MAX_PEOPLE) {
                        addedPeople.push(person);
                        addedWeight += person.weight;
                    } else {
                        this.addLog(`Không đón được ${person.weight} kg tại tầng ${floor}: Quá tải hoặc quá số người`, 'warning');
                    }
                }
                this.people = [...this.people, ...addedPeople];
                this.currentWeight += addedWeight;
                this.pendingPeople = this.pendingPeople.filter(p => p.pickup !== floor);
                this.addLog(`Đã đón ${addedPeople.length} người, tăng ${addedWeight} kg. Tổng weight: ${this.currentWeight} kg`, 'success');
                this.updateDisplay();
                this.updatePeopleList();
            }
            
            await this.delay(2000);
            
            const closed = await this.closeDoors();
            if (!closed) break;
        }
        
        this.isMoving = false;
        this.updateButtonStates();
        this.addLog('Hoàn thành đón khách. Sẵn sàng di chuyển đến tầng đi.', 'success');
    }
    
    async startMovement() {
        const destinationFloors = [...new Set(this.people.map(p => p.dest))].sort();
        if (this.isMoving || destinationFloors.length === 0 || this.people.length === 0) return;
        
        if (!confirm(`Xác nhận di chuyển đến ${destinationFloors.length} tầng: ${destinationFloors.join(', ')}?`)) {
            this.addLog('Hủy bỏ di chuyển', 'system');
            return;
        }
        
        if (!this.performSafetyCheck()) return;
        
        this.isMoving = true;
        this.updateButtonStates();
        this.addLog('Bắt đầu di chuyển đến các tầng đi...', 'system');
        
        const sorted = destinationFloors.sort((a, b) => Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor));
        
        for (const floor of sorted) {
            if (floor !== this.currentFloor) {
                const moved = await this.moveToFloor(floor);
                if (!moved) break;
            }
            
            await this.openDoors();
            
            const peopleToDrop = this.people.filter(p => p.dest === floor);
            
            if (peopleToDrop.length > 0) {
                let totalDropWeight = 0;
                peopleToDrop.forEach(person => totalDropWeight += person.weight);
                
                this.people = this.people.filter(p => p.dest !== floor);
                this.currentWeight -= totalDropWeight;
                
                this.addLog(`Trả ${peopleToDrop.length} người tại tầng ${floor}, giảm ${totalDropWeight} kg. Còn lại: ${this.currentWeight} kg`, 'success');
                this.updateDisplay();
                this.updatePeopleList();
            } else {
                this.addLog(`Không có khách xuống tầng ${floor}`, 'system');
            }
            
            await this.delay(2000);
            
            const closed = await this.closeDoors();
            if (!closed) break;
        }
        
        this.isMoving = false;
        this.totalTrips += 1;
        this.efficiencyScore = Math.max(85, 100 - (this.energyConsumption * 0.5 + (this.currentWeight > 900 ? 10 : 0)));
        this.updateHeaderStats();
        this.updateButtonStates();
        this.addLog('Hoàn thành chuyến đi. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
        this.playSound('arrival');
    }
    
    async startContinuousTrip() {
        const allFloors = [...new Set([...this.pendingPeople.map(p => p.pickup), ...this.people.map(p => p.dest)])].sort();
        if (this.isMoving || allFloors.length === 0) return;
        
        if (!confirm(`Xác nhận chuyến đi liên tục qua ${allFloors.length} tầng: ${allFloors.join(', ')}?`)) {
            this.addLog('Hủy bỏ chuyến đi', 'system');
            return;
        }
        
        if (!this.performSafetyCheck()) return;
        
        this.isMoving = true;
        this.updateButtonStates();
        this.addLog(`Bắt đầu chuyến đi liên tục qua các tầng: ${allFloors.join(', ')}`, 'system');
        
        for (const floor of allFloors) {
            if (floor !== this.currentFloor) {
                const moved = await this.moveToFloor(floor);
                if (!moved) break;
            }
            
            await this.openDoors();
            this.addLog(`Đã đến tầng ${floor}`, 'success');
            
            // Pickup
            const peopleToPickup = this.pendingPeople.filter(p => p.pickup === floor);
            if (peopleToPickup.length > 0) {
                let addedWeight = 0;
                const addedPeople = [];
                for (const person of peopleToPickup) {
                    if (this.currentWeight + addedWeight + person.weight <= this.MAX_WEIGHT && this.people.length + addedPeople.length + 1 <= this.MAX_PEOPLE) {
                        addedPeople.push(person);
                        addedWeight += person.weight;
                    } else {
                        this.addLog(`Không đón được ${person.weight} kg tại tầng ${floor}: Quá tải hoặc quá số người`, 'warning');
                    }
                }
                this.people = [...this.people, ...addedPeople];
                this.currentWeight += addedWeight;
                this.pendingPeople = this.pendingPeople.filter(p => p.pickup !== floor);
                this.addLog(`Đã đón ${addedPeople.length} người, tăng ${addedWeight} kg`, 'success');
                this.updateDisplay();
                this.updatePeopleList();
            }
            
            // Drop
            const peopleToDrop = this.people.filter(p => p.dest === floor);
            if (peopleToDrop.length > 0) {
                let totalDropWeight = 0;
                peopleToDrop.forEach(person => totalDropWeight += person.weight);
                
                this.people = this.people.filter(p => p.dest !== floor);
                this.currentWeight -= totalDropWeight;
                
                this.addLog(`Trả ${peopleToDrop.length} người tại tầng ${floor}, giảm ${totalDropWeight} kg`, 'success');
                this.updateDisplay();
                this.updatePeopleList();
            } else {
                this.addLog(`Không có khách xuống tầng ${floor}`, 'system');
            }
            
            await this.delay(2000);
            
            const closed = await this.closeDoors();
            if (!closed) break;
        }
        
        this.isMoving = false;
        this.totalTrips += 1;
        this.efficiencyScore = Math.max(85, 100 - (this.energyConsumption * 0.5 + (this.currentWeight > 900 ? 10 : 0)));
        this.updateHeaderStats();
        this.updateButtonStates();
        this.addLog('Hoàn thành chuyến đi liên tục. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
        this.playSound('arrival');
    }
    
    performSafetyCheck() {
        if (this.currentWeight > this.MAX_WEIGHT) {
            this.addLog('Rủi ro: Quá tải! Không thể vận hành.', 'error');
            this.showEmergency('Quá tải! Vui lòng giảm số người trong thang máy.');
            return false;
        }
        
        if (Math.random() < 0.005) {
            this.handleSystemFailure();
            return false;
        }
        
        return true;
    }
    
    handleMotorFailure(floor) {
        this.addLog(`Rủi ro: Motor gặp vấn đề do tải nặng - Dừng khẩn cấp tại tầng ${floor}.`, 'error');
        this.showEmergency('Motor gặp sự cố! Gọi cứu hộ (mô phỏng). Reset thang máy để tiếp tục.');
        this.isMoving = false;
        this.updateButtonStates();
    }
    
    handleDoorMalfunction() {
        this.addLog('Rủi ro: Cửa không đóng do an toàn. Không di chuyển.', 'error');
        this.showEmergency('Cửa không đóng được! Kiểm tra sensor và thử đóng cửa thủ công.');
        this.isMoving = false;
        this.updateButtonStates();
    }
    
    handleSystemFailure() {
        this.addLog('Rủi ro: Mất điện - Thang máy dừng đột ngột.', 'error');
        this.showEmergency('Mất điện! Sử dụng phanh khẩn cấp (auto). Chờ reset hoặc gọi kỹ thuật.');
        this.isMoving = false;
        this.updateButtonStates();
    }
    
    showEmergency(message) {
        this.emergencyMessage.textContent = message;
        this.emergencyPanel.style.display = 'flex';
    }
    
    resetSystem() {
        this.currentFloor = 1;
        this.currentWeight = 0;
        this.people = [];
        this.pendingPeople = [];
        this.isMoving = false;
        this.doorsOpen = true;
        this.energyConsumption = 0;
        this.totalTrips = 0;
        this.efficiencyScore = 98.5;
        this.selectedPickup = null;
        this.selectedDest = null;
        this.errorMessageEl.style.display = 'none';
        this.emergencyPanel.style.display = 'none';
        this.logs = [];
        
        this.updateDisplay();
        this.updatePickupButtons();
        this.updateDestButtons();
        this.updatePendingList();
        this.updatePeopleList();
        this.updateFloorSummary();
        this.updateLogDisplay();
        this.updateButtonStates();
        this.updateHeaderStats();
        
        this.addLog('Hệ thống đã được reset. AI engine đang khởi động lại...', 'system');
    }
    
    updateDisplay() {
        this.currentFloorEl.textContent = this.currentFloor;
        this.currentWeightEl.textContent = this.currentWeight + ' kg';
        const capacityPercent = (this.currentWeight / this.MAX_WEIGHT) * 100;
        this.capacityFill.style.width = Math.min(capacityPercent, 100) + '%';
        this.capacityFill.classList.remove('bg-green-500', 'bg-yellow-500', 'bg-red-500');
        if (capacityPercent > 90) {
            this.capacityFill.classList.add('bg-red-500');
        } else if (capacityPercent > 70) {
            this.capacityFill.classList.add('bg-yellow-500');
        } else {
            this.capacityFill.classList.add('bg-green-500');
        }
        const remaining = this.MAX_WEIGHT - this.currentWeight;
        this.capacityText.textContent = remaining >= 0 ? `Còn chứa: ${remaining} kg` : `Quá tải: ${Math.abs(remaining)} kg`;
        this.peopleCount.textContent = `Số người: ${this.people.length} / ${this.MAX_PEOPLE}`;
        this.updateDoorsDisplay();
        this.updateEnergyDisplay();
    }
    
    updateDoorsDisplay() {
        this.doorsContainer.classList.toggle('open', this.doorsOpen);
        this.doorStatus.textContent = this.doorsOpen ? '🔓 Cửa Mở' : '🔒 Cửa Đóng';
    }
    
    updateSensorsDisplay() {
        this.sensorsList.innerHTML = '';
        Object.entries(this.sensors).forEach(([key, sensor]) => {
            const div = document.createElement('div');
            div.className = 'sensor-item';
            div.innerHTML = `
                <span class="capitalize">${key}</span>
                <div class="text-right">
                    <div class="font-semibold">${sensor.value} ${key === 'weight' ? 'kg' : key === 'temperature' ? '°C' : key === 'vibration' ? 'g' : 'V'}</div>
                    <div class="sensor-status ${sensor.status}">
                        ${sensor.status === 'safe' ? '● Normal' : sensor.status === 'warning' ? '● Warning' : '● Critical'}
                    </div>
                </div>
            `;
            this.sensorsList.appendChild(div);
        });
    }
    
    updatePendingList() {
        this.pendingList.innerHTML = '';
        if (this.pendingPeople.length === 0) {
            this.pendingList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user opacity-50"></i>
                    <div>Chưa có ai chờ đón</div>
                </div>
            `;
        } else {
            this.pendingPeople.forEach(person => {
                const div = document.createElement('div');
                div.className = 'list-item';
                div.innerHTML = `
                    <div class="text-sm">
                        <div class="font-semibold">${person.weight} kg</div>
                        <div class="text-gray-400 text-xs">
                            Đón: Tầng ${person.pickup} → Đi: Tầng ${person.dest}
                        </div>
                    </div>
                    <button class="remove-btn" data-id="${person.id}" data-pending="true">✕</button>
                `;
                div.querySelector('.remove-btn').addEventListener('click', () => this.removePerson(person.id, true));
                this.pendingList.appendChild(div);
            });
        }
        this.updateFloorSummary();
    }
    
    updatePeopleList() {
        this.peopleList.innerHTML = '';
        if (this.people.length === 0) {
            this.peopleList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user opacity-50"></i>
                    <div>Chưa có ai trong thang máy</div>
                </div>
            `;
        } else {
            this.people.forEach(person => {
                const div = document.createElement('div');
                div.className = 'list-item';
                div.innerHTML = `
                    <div class="text-sm">
                        <div class="font-semibold">${person.weight} kg</div>
                        <div class="text-gray-400 text-xs">
                            Đón: Tầng ${person.pickup} → Đi: Tầng ${person.dest}
                        </div>
                    </div>
                    <button class="remove-btn" data-id="${person.id}">✕</button>
                `;
                div.querySelector('.remove-btn').addEventListener('click', () => this.removePerson(person.id));
                this.peopleList.appendChild(div);
            });
        }
        this.updateFloorSummary();
    }
    
    updateFloorSummary() {
        const pickupFloors = [...new Set(this.pendingPeople.map(p => p.pickup))];
        const destFloors = [...new Set([...this.people.map(p => p.dest), ...this.pendingPeople.map(p => p.dest)])];
        
        if (this.people.length > 0 || this.pendingPeople.length > 0) {
            this.floorSummary.style.display = 'block';
            this.floorSummary.innerHTML = `
                <div>Tầng đón: ${pickupFloors.length > 0 ? pickupFloors.join(', ') : 'Không có'}</div>
                <div>Tầng đi: ${destFloors.length > 0 ? destFloors.join(', ') : 'Không có'}</div>
            `;
        } else {
            this.floorSummary.style.display = 'none';
        }
        
        this.pickupBtn.textContent = `Đón Khách (${pickupFloors.length})`;
        this.goBtn.textContent = `Đi (${destFloors.length})`;
        this.updateButtonStates();
    }
    
    updateLogDisplay() {
        this.logContainer.innerHTML = '';
        if (this.logs.length === 0) {
            this.logContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-activity opacity-50"></i>
                    <div class="text-sm">Chưa có hoạt động</div>
                </div>
            `;
            this.clearLogBtn.style.display = 'none';
        } else {
            this.logs.forEach(log => {
                const div = document.createElement('div');
                div.className = `log-entry ${log.type}`;
                div.innerHTML = `
                    <div class="flex-between">
                        <span class="flex-1">${log.message}</span>
                        <span class="text-xs text-gray-400 ml-2">${log.timestamp}</span>
                    </div>
                `;
                this.logContainer.appendChild(div);
            });
            this.clearLogBtn.style.display = 'block';
        }
        this.logContainer.scrollTop = this.logContainer.scrollHeight;
    }
    
    updateEnergyDisplay() {
        this.energyConsumptionEl.textContent = this.energyConsumption.toFixed(2) + ' kWh';
        this.energyFill.style.width = Math.min((this.energyConsumption / 10) * 100, 100) + '%';
        this.energyEfficiencyEl.textContent = this.efficiencyScore.toFixed(1) + '%';
    }
    
    updateHeaderStats() {
        this.efficiencyScoreEl.textContent = this.efficiencyScore.toFixed(1) + '%';
        this.totalTripsEl.textContent = this.totalTrips;
    }
    
    updateFloorDisplay() {
        this.currentFloorEl.textContent = this.currentFloor;
    }
    
    updateButtonStates() {
        const pickupFloors = [...new Set(this.pendingPeople.map(p => p.pickup))];
        const destFloors = [...new Set(this.people.map(p => p.dest))];
        
        this.weightInput.disabled = this.isMoving;
        this.addPersonBtn.disabled = this.isMoving;
        this.pickupBtn.disabled = pickupFloors.length === 0 || this.isMoving;
        this.goBtn.disabled = destFloors.length === 0 || this.people.length === 0 || this.isMoving;
        this.continuousBtn.disabled = (pickupFloors.length === 0 && destFloors.length === 0) || this.isMoving;
        
        // Disable floor buttons when moving
        const allFloorButtons = document.querySelectorAll('.pickup-btn, .dest-btn');
        allFloorButtons.forEach(btn => btn.disabled = this.isMoving);
        
        // Update remove buttons in lists
        const removeBtns = document.querySelectorAll('.remove-btn');
        removeBtns.forEach(btn => btn.disabled = this.isMoving);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SmartElevatorSystem();
});