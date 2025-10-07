// Elevator Simulation System
class ElevatorSystem {
    constructor() {
        this.currentFloor = 1;
        this.targetFloor = 1;
        this.currentWeight = 0;
        this.maxWeight = 1000;
        this.people = [];
        this.isMoving = false;
        this.doorsOpen = true;
        this.selectedFloor = null;
        this.risks = {
            overload: false,
            invalidInput: false,
            motorFailure: false,
            doorMalfunction: false,
            systemFailure: false
        };
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
        this.logMessage('Hệ thống đã sẵn sàng. Chào mừng bạn đến với thang máy thông minh!', 'system');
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
        this.floorButtons = document.querySelectorAll('.floor-btn');
        this.goBtn = document.getElementById('goBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.errorMessage = document.getElementById('errorMessage');
        
        // Status elements
        this.logContainer = document.getElementById('logContainer');
        this.riskContainer = document.getElementById('riskContainer');
        this.peopleList = document.getElementById('peopleList');
        this.emergencyPanel = document.getElementById('emergencyPanel');
        this.emergencyMessage = document.getElementById('emergencyMessage');
        this.emergencyResetBtn = document.getElementById('emergencyResetBtn');
    }

    bindEvents() {
        // Add person button
        this.addPersonBtn.addEventListener('click', () => this.addPerson());
        
        // Weight input enter key
        this.weightInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addPerson();
        });
        
        // Floor selection
        this.floorButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectFloor(parseInt(btn.dataset.floor)));
        });
        
        // Go button
        this.goBtn.addEventListener('click', () => this.startMovement());
        
        // Reset button
        this.resetBtn.addEventListener('click', () => this.resetSystem());
        
        // Emergency reset
        this.emergencyResetBtn.addEventListener('click', () => this.resetSystem());
        
        // Weight input validation
        this.weightInput.addEventListener('input', () => this.validateWeightInput());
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

    addPerson() {
        const weight = parseFloat(this.weightInput.value);
        
        // Validate input
        if (!this.weightInput.value) {
            this.showError('Vui lòng nhập cân nặng');
            return;
        }
        
        if (!this.validateWeightInput()) {
            return;
        }
        
        // Check overload risk
        if (this.currentWeight + weight > this.maxWeight) {
            this.showError(`Không thể thêm! Sẽ quá tải ${this.currentWeight + weight - this.maxWeight} kg`);
            this.logMessage(`Rủi ro: Quá tải ${this.currentWeight + weight - this.maxWeight} kg! Thang máy không đóng cửa.`, 'error');
            this.updateRiskStatus('overload', true);
            return;
        }
        
        // Add person
        const personId = Date.now();
        this.people.push({ id: personId, weight: weight });
        this.currentWeight += weight;
        
        this.logMessage(`Người mới vào với cân nặng ${weight} kg. Tổng hiện tại: ${this.currentWeight} kg. Còn chứa: ${this.maxWeight - this.currentWeight} kg.`, 'success');
        
        this.weightInput.value = '';
        this.updateDisplay();
        this.updatePeopleList();
        this.updateRiskStatus('overload', false);
        this.clearError();
        
        // Play sound effect
        this.playSound('ding');
    }

    removePerson(personId) {
        const personIndex = this.people.findIndex(p => p.id === personId);
        if (personIndex === -1) return;
        
        const person = this.people[personIndex];
        this.people.splice(personIndex, 1);
        this.currentWeight -= person.weight;
        
        this.logMessage(`Người có cân nặng ${person.weight} kg đã ra khỏi thang máy. Tổng hiện tại: ${this.currentWeight} kg.`, 'success');
        
        this.updateDisplay();
        this.updatePeopleList();
        this.updateRiskStatus('overload', false);
    }

    selectFloor(floor) {
        if (this.isMoving) return;
        
        // Remove previous selection
        this.floorButtons.forEach(btn => btn.classList.remove('selected'));
        
        // Select new floor
        const selectedBtn = document.querySelector(`[data-floor="${floor}"]`);
        selectedBtn.classList.add('selected');
        this.selectedFloor = floor;
        
        this.logMessage(`Chọn tầng ${floor} từ tầng hiện tại ${this.currentFloor}.`, 'system');
        
        // Enable go button if not same floor
        this.goBtn.disabled = (floor === this.currentFloor);
    }

    async startMovement() {
        if (this.isMoving || !this.selectedFloor || this.selectedFloor === this.currentFloor) return;
        
        // Safety check before movement
        if (!this.performSafetyCheck()) return;
        
        this.isMoving = true;
        this.goBtn.disabled = true;
        
        // Close doors
        await this.closeDoors();
        
        // Start movement
        this.targetFloor = this.selectedFloor;
        const direction = this.targetFloor > this.currentFloor ? 'up' : 'down';
        
        this.logMessage(`Di chuyển từ tầng ${this.currentFloor} đến tầng ${this.targetFloor} (${direction === 'up' ? 'lên' : 'xuống'}).`, 'system');
        
        // Simulate movement with steps
        await this.simulateMovement();
        
        // Open doors
        await this.openDoors();
        
        this.currentFloor = this.targetFloor;
        this.isMoving = false;
        this.selectedFloor = null;
        
        // Clear floor selection
        this.floorButtons.forEach(btn => btn.classList.remove('selected'));
        
        this.updateDisplay();
        this.logMessage(`Đến tầng ${this.currentFloor}. Mở cửa. Tổng trọng lượng vẫn ${this.currentWeight} kg.`, 'success');
        
        // Play arrival sound
        this.playSound('arrival');
    }

    async simulateMovement() {
        const totalFloors = Math.abs(this.targetFloor - this.currentFloor);
        const direction = this.targetFloor > this.currentFloor ? 1 : -1;
        
        for (let i = 1; i <= totalFloors; i++) {
            const intermediateFloor = this.currentFloor + (direction * i);
            
            // Check for random motor failure risk
            if (this.currentWeight > 900 && Math.random() < 0.1) {
                this.handleMotorFailure(intermediateFloor);
                return;
            }
            
            // Update floor display
            this.currentFloorDisplay.textContent = intermediateFloor;
            
            // Log intermediate step
            this.logMessage(`Đang ở tầng ${intermediateFloor}...`, 'system');
            
            // Wait for movement time
            await this.delay(1000);
        }
    }

    async closeDoors() {
        this.logMessage('Kiểm tra weight sensor: OK. Đóng cửa.', 'system');
        
        // Check for door malfunction risk
        if (this.currentWeight > 950 && Math.random() < 0.05) {
            this.handleDoorMalfunction();
            return false;
        }
        
        this.elevatorCabin.classList.remove('doors-open');
        this.doorsOpen = false;
        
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
            this.updateRiskStatus('overload', true);
            this.showEmergency('Quá tải! Vui lòng giảm số người trong thang máy.');
            return false;
        }
        
        // Check system failure (random)
        if (Math.random() < 0.02) {
            this.handleSystemFailure();
            return false;
        }
        
        return true;
    }

    handleMotorFailure(floor) {
        this.logMessage(`Rủi ro: Motor gặp vấn đề do tải nặng → Dừng khẩn cấp tại tầng ${floor}.`, 'error');
        this.updateRiskStatus('motorFailure', true);
        this.showEmergency('Motor gặp sự cố! Gọi cứu hộ (mô phỏng). Reset thang máy để tiếp tục.');
        this.isMoving = false;
    }

    handleDoorMalfunction() {
        this.logMessage('Rủi ro: Cửa không đóng do an toàn. Không di chuyển.', 'error');
        this.updateRiskStatus('doorMalfunction', true);
        this.showEmergency('Cửa không đóng được! Kiểm tra sensor và thử đóng cửa thủ công.');
        this.isMoving = false;
    }

    handleSystemFailure() {
        this.logMessage('Rủi ro: Mất điện → Thang máy dừng đột ngột.', 'error');
        this.updateRiskStatus('systemFailure', true);
        this.showEmergency('Mất điện! Sử dụng phanh khẩn cấp (auto). Chờ reset hoặc gọi kỹ thuật.');
        this.isMoving = false;
    }

    showEmergency(message) {
        this.emergencyMessage.textContent = message;
        this.emergencyPanel.style.display = 'flex';
        this.elevatorCabin.classList.add('elevator-shake');
    }

    resetSystem() {
        // Reset all values
        this.currentWeight = 0;
        this.people = [];
        this.currentFloor = 1;
        this.targetFloor = 1;
        this.selectedFloor = null;
        this.isMoving = false;
        this.doorsOpen = true;
        
        // Reset risks
        Object.keys(this.risks).forEach(risk => {
            this.risks[risk] = false;
        });
        
        // Reset UI
        this.elevatorCabin.classList.remove('doors-open', 'elevator-shake', 'elevator-moving');
        this.floorButtons.forEach(btn => btn.classList.remove('selected'));
        this.goBtn.disabled = true;
        this.weightInput.value = '';
        this.clearError();
        this.emergencyPanel.style.display = 'none';
        
        // Update displays
        this.updateDisplay();
        this.updatePeopleList();
        this.updateRiskStatus();
        
        this.logMessage('Hệ thống đã được reset. Sẵn sàng hoạt động.', 'system');
    }

    updateDisplay() {
        // Update floor display
        this.currentFloorDisplay.textContent = this.currentFloor;
        
        // Update weight display
        this.weightValue.textContent = this.currentWeight;
        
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
    }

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
                </div>
                <button class="remove-person" onclick="elevatorSystem.removePerson(${person.id})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    updateRiskStatus(riskType = null, status = null) {
        if (riskType && status !== null) {
            this.risks[riskType] = status;
        }
        
        const riskItems = [
            {
                key: 'overload',
                icon: 'fas fa-weight-hanging',
                text: this.risks.overload ? 'Weight Sensor: Quá tải!' : 'Weight Sensor: Hoạt động bình thường',
                status: this.risks.overload ? 'danger' : 'safe'
            },
            {
                key: 'doorMalfunction',
                icon: 'fas fa-door-open',
                text: this.risks.doorMalfunction ? 'Hệ thống cửa: Lỗi!' : 'Hệ thống cửa: Sẵn sàng',
                status: this.risks.doorMalfunction ? 'danger' : 'safe'
            },
            {
                key: 'motorFailure',
                icon: 'fas fa-cog',
                text: this.risks.motorFailure ? 'Motor: Gặp sự cố!' : 'Motor: Hoạt động tốt',
                status: this.risks.motorFailure ? 'danger' : 'safe'
            },
            {
                key: 'systemFailure',
                icon: 'fas fa-exclamation-triangle',
                text: this.risks.systemFailure ? 'Hệ thống: Lỗi!' : 'Hệ thống: Bình thường',
                status: this.risks.systemFailure ? 'danger' : 'safe'
            }
        ];
        
        this.riskContainer.innerHTML = riskItems.map(item => `
            <div class="risk-item ${item.status}">
                <i class="${item.icon}"></i>
                <span>${item.text}</span>
            </div>
        `).join('');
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
        // Simple sound simulation using Web Audio API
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
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the elevator system when page loads
let elevatorSystem;
document.addEventListener('DOMContentLoaded', () => {
    elevatorSystem = new ElevatorSystem();
});

// Add some additional utility functions
function addRandomPerson() {
    const randomWeight = Math.floor(Math.random() * 80) + 50; // 50-130 kg
    elevatorSystem.weightInput.value = randomWeight;
    elevatorSystem.addPerson();
}

function simulateOverload() {
    elevatorSystem.weightInput.value = 600;
    elevatorSystem.addPerson();
    elevatorSystem.weightInput.value = 500;
    elevatorSystem.addPerson();
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey) {
        switch(e.key) {
            case 'r':
                e.preventDefault();
                elevatorSystem.resetSystem();
                break;
            case 'Enter':
                e.preventDefault();
                elevatorSystem.addPerson();
                break;
        }
    }
});
