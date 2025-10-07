import React, { useState, useEffect, useRef } from 'react';
import { User, ArrowUp, ArrowDown, AlertTriangle, TrendingUp, Activity } from 'lucide-react';

const SmartElevatorSystem = () => {
  // Core state
  const [currentFloor, setCurrentFloor] = useState(1);
  const [currentWeight, setCurrentWeight] = useState(0);
  const [people, setPeople] = useState([]);
  const [pendingPeople, setPendingPeople] = useState([]);
  const [isMoving, setIsMoving] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(true);
  
  // Input state
  const [weightInput, setWeightInput] = useState('');
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [selectedDest, setSelectedDest] = useState(null);
  
  // System metrics
  const [energyConsumption, setEnergyConsumption] = useState(0);
  const [totalTrips, setTotalTrips] = useState(0);
  const [efficiencyScore, setEfficiencyScore] = useState(98.5);
  
  // Sensors
  const [sensors, setSensors] = useState({
    weight: { value: 0, status: 'safe' },
    temperature: { value: 22, status: 'safe' },
    vibration: { value: 0.2, status: 'safe' },
    power: { value: 380, status: 'safe' }
  });
  
  // UI state
  const [errorMessage, setErrorMessage] = useState('');
  const [logs, setLogs] = useState([]);
  const [emergencyPanel, setEmergencyPanel] = useState({ show: false, message: '' });
  
  // Constants
  const MAX_WEIGHT = 1000;
  const MAX_PEOPLE = 15;
  const FLOORS = [1, 2, 3, 4, 5];
  
  // Refs for audio
  const audioContextRef = useRef(null);
  
  // Derived state - aggregate pickup and destination floors
  const pickupFloors = [...new Set(pendingPeople.map(p => p.pickup))].sort();
  const destinationFloors = [...new Set([...people.map(p => p.dest), ...pendingPeople.map(p => p.dest)])].sort(); // Bao gồm cả pending để continuous trip
  
  // Initialize audio context
  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.log('Audio not supported');
    }
  }, []);
  
  // Sensor simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const loadFactor = currentWeight / MAX_WEIGHT;
      setSensors(prev => ({
        weight: { value: currentWeight, status: currentWeight > 950 ? 'danger' : currentWeight > 700 ? 'warning' : 'safe' },
        temperature: { 
          value: parseFloat((22 + loadFactor * 3 + (Math.random() - 0.5) * 2).toFixed(1)),
          status: prev.temperature.value > 30 ? 'danger' : prev.temperature.value > 28 ? 'warning' : 'safe'
        },
        vibration: { 
          value: parseFloat((0.2 + loadFactor * 0.5 + (Math.random() - 0.5) * 0.3).toFixed(2)),
          status: prev.vibration.value > 1.2 ? 'danger' : prev.vibration.value > 0.8 ? 'warning' : 'safe'
        },
        power: { 
          value: parseFloat((380 + loadFactor * 20 + (Math.random() - 0.5) * 10).toFixed(0)),
          status: prev.power.value < 370 || prev.power.value > 390 ? 'warning' : 'safe'
        }
      }));
    }, 2000);
    
    return () => clearInterval(interval);
  }, [currentWeight]);
  
  // Helper functions
  const addLog = (message, type = 'system') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { message, type, timestamp }]);
  };
  
  const showError = (msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(''), 3000);
  };
  
  const playSound = (type) => {
    if (!audioContextRef.current) return;
    try {
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      if (type === 'ding') {
        oscillator.frequency.setValueAtTime(800, audioContextRef.current.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContextRef.current.currentTime + 0.1);
      } else if (type === 'arrival') {
        oscillator.frequency.setValueAtTime(600, audioContextRef.current.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioContextRef.current.currentTime + 0.2);
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + 0.2);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + 0.2);
    } catch (e) {}
  };
  
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  
  // Add person (now as pending)
  const addPerson = () => {
    if (isMoving) {
      showError('Không thể thêm người khi thang máy đang di chuyển');
      return;
    }
    
    const weight = parseFloat(weightInput);
    
    // Validation
    if (!weight || weight <= 0 || weight > 200) {
      showError('Vui lòng nhập cân nặng hợp lệ (1-200 kg)');
      return;
    }
    
    if (!selectedPickup) {
      showError('Vui lòng chọn tầng đón');
      return;
    }
    
    if (!selectedDest) {
      showError('Vui lòng chọn tầng đi');
      return;
    }
    
    if (selectedPickup === selectedDest) {
      showError('Tầng đón và tầng đi không được trùng nhau');
      return;
    }
    
    if (people.length + pendingPeople.length >= MAX_PEOPLE) {
      showError(`Đã đạt giới hạn số người (${MAX_PEOPLE} người)`);
      return;
    }
    
    // Add to pending
    const newPerson = {
      id: Date.now() + Math.random(),
      weight: weight,
      pickup: selectedPickup,
      dest: selectedDest
    };
    
    setPendingPeople(prev => [...prev, newPerson]);
    
    addLog(`Đăng ký chờ đón: ${weight} kg từ tầng ${selectedPickup} đến ${selectedDest}`, 'success');
    
    // Clear inputs
    setWeightInput('');
    setSelectedPickup(null);
    setSelectedDest(null);
    
    playSound('ding');
  };
  
  // Remove person (from people or pending)
  const removePerson = (id, fromPending = false) => {
    if (isMoving) {
      addLog('Không thể xóa người khi thang máy đang di chuyển', 'warning');
      return;
    }
    
    if (fromPending) {
      const person = pendingPeople.find(p => p.id === id);
      if (!person) return;
      setPendingPeople(prev => prev.filter(p => p.id !== id));
      addLog(`Hủy đăng ký chờ ${person.weight} kg từ tầng ${person.pickup}`, 'success');
    } else {
      const person = people.find(p => p.id === id);
      if (!person) return;
      setPeople(prev => prev.filter(p => p.id !== id));
      setCurrentWeight(prev => prev - person.weight);
      addLog(`Người ${person.weight} kg đã ra khỏi thang máy. Còn lại ${people.length - 1} người`, 'success');
    }
    playSound('ding');
  };
  
  // Move to floor
  const moveToFloor = async (targetFloor) => {
    if (targetFloor === currentFloor) return true;
    
    // Close doors if open
    if (doorsOpen) {
      const closed = await closeDoors();
      if (!closed) return false;
    }
    
    const direction = targetFloor > currentFloor ? 'up' : 'down';
    addLog(`Di chuyển từ tầng ${currentFloor} đến tầng ${targetFloor} (${direction === 'up' ? 'lên' : 'xuống'})`, 'system');
    
    // Simulate movement
    const totalFloors = Math.abs(targetFloor - currentFloor);
    const moveDirection = targetFloor > currentFloor ? 1 : -1;
    
    // Energy calculation
    const baseEnergy = totalFloors * 0.5;
    const weightFactor = currentWeight / MAX_WEIGHT;
    const totalEnergy = baseEnergy * (1 + weightFactor * 0.5);
    setEnergyConsumption(prev => prev + totalEnergy);
    
    for (let i = 1; i <= totalFloors; i++) {
      const intermediateFloor = currentFloor + (moveDirection * i);
      
      // Check random failure
      const failureRisk = currentWeight > 900 ? 0.05 : 0.01;
      if (Math.random() < failureRisk) {
        handleMotorFailure(intermediateFloor);
        return false;
      }
      
      setCurrentFloor(intermediateFloor);
      
      const speed = 2.5 + (Math.random() - 0.5);
      addLog(`Tầng ${intermediateFloor} - Tốc độ: ${speed.toFixed(1)} m/s, Cân nặng: ${currentWeight} kg`, 'system');
      
      await delay(800 + Math.random() * 400);
    }
    
    addLog(`Đã đến tầng ${targetFloor}. Cân nặng hiện tại: ${currentWeight} kg (${people.length} người)`, 'success');
    return true;
  };
  
  // Close doors
  const closeDoors = async () => {
    addLog('Kiểm tra weight sensor: OK. Đóng cửa.', 'system');
    
    const doorRisk = currentWeight > 950 ? 0.02 : 0.005;
    if (Math.random() < doorRisk) {
      handleDoorMalfunction();
      return false;
    }
    
    setDoorsOpen(false);
    await delay(800);
    return true;
  };
  
  // Open doors
  const openDoors = async () => {
    setDoorsOpen(true);
    await delay(800);
  };
  
  // Pickup process
  const startPickup = async () => {
    if (isMoving || pickupFloors.length === 0) return;
    
    if (!window.confirm(`Xác nhận đón khách từ ${pickupFloors.length} tầng: ${pickupFloors.join(', ')}?`)) {
      addLog('Hủy bỏ đón khách', 'system');
      return;
    }
    
    setIsMoving(true);
    addLog('Bắt đầu đón khách từ các tầng đã chọn...', 'system');
    
    // Sort by distance
    const sorted = [...pickupFloors].sort((a, b) => 
      Math.abs(a - currentFloor) - Math.abs(b - currentFloor)
    );
    
    for (const floor of sorted) {
      if (floor !== currentFloor) {
        const moved = await moveToFloor(floor);
        if (!moved) break;
      }
      
      await openDoors();
      addLog(`Đón khách tại tầng ${floor}`, 'success');
      
      // Pickup from pending
      const peopleToPickup = pendingPeople.filter(p => p.pickup === floor);
      if (peopleToPickup.length > 0) {
        let addedWeight = 0;
        const addedPeople = [];
        peopleToPickup.forEach(person => {
          if (currentWeight + person.weight <= MAX_WEIGHT && people.length + 1 <= MAX_PEOPLE) {
            addedPeople.push(person);
            addedWeight += person.weight;
          } else {
            addLog(`Không đón được ${person.weight} kg tại tầng ${floor}: Quá tải hoặc quá số người`, 'warning');
          }
        });
        setPeople(prev => [...prev, ...addedPeople]);
        setCurrentWeight(prev => prev + addedWeight);
        setPendingPeople(prev => prev.filter(p => p.pickup !== floor));
        addLog(`Đã đón ${addedPeople.length} người, tăng ${addedWeight} kg. Tổng weight: ${currentWeight + addedWeight} kg`, 'success');
      }
      
      await delay(2000);
      
      const closed = await closeDoors();
      if (!closed) break;
    }
    
    setIsMoving(false);
    addLog('Hoàn thành đón khách. Sẵn sàng di chuyển đến tầng đi.', 'success');
  };
  
  // Destination process
  const startMovement = async () => {
    if (isMoving || destinationFloors.length === 0 || people.length === 0) return;
    
    if (!window.confirm(`Xác nhận di chuyển đến ${destinationFloors.length} tầng: ${destinationFloors.join(', ')}?`)) {
      addLog('Hủy bỏ di chuyển', 'system');
      return;
    }
    
    if (!performSafetyCheck()) return;
    
    setIsMoving(true);
    addLog('Bắt đầu di chuyển đến các tầng đi...', 'system');
    
    const sorted = [...destinationFloors].sort((a, b) => 
      Math.abs(a - currentFloor) - Math.abs(b - currentFloor)
    );
    
    for (const floor of sorted) {
      if (floor !== currentFloor) {
        const moved = await moveToFloor(floor);
        if (!moved) break;
      }
      
      await openDoors();
      
      // Drop people with this destination
      const peopleToDrop = people.filter(p => p.dest === floor);
      
      if (peopleToDrop.length > 0) {
        let totalDropWeight = 0;
        peopleToDrop.forEach(person => {
          totalDropWeight += person.weight;
        });
        
        setPeople(prev => prev.filter(p => p.dest !== floor));
        setCurrentWeight(prev => prev - totalDropWeight);
        
        addLog(`Trả ${peopleToDrop.length} người tại tầng ${floor}, giảm ${totalDropWeight} kg. Còn lại: ${currentWeight - totalDropWeight} kg`, 'success');
      } else {
        addLog(`Không có khách xuống tầng ${floor}`, 'system');
      }
      
      await delay(2000);
      
      const closed = await closeDoors();
      if (!closed) break;
    }
    
    setIsMoving(false);
    setTotalTrips(prev => prev + 1);
    
    // Update efficiency (thống nhất công thức)
    const newEfficiency = Math.max(85, 100 - (energyConsumption * 0.5 + (currentWeight > 900 ? 10 : 0)));
    setEfficiencyScore(newEfficiency);
    
    addLog('Hoàn thành chuyến đi. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
    playSound('arrival');
  };
  
  // Continuous trip
  const startContinuousTrip = async () => {
    if (isMoving || (pickupFloors.length === 0 && destinationFloors.length === 0)) return;
    
    const allFloors = [...new Set([...pickupFloors, ...destinationFloors])].sort();
    
    if (!window.confirm(`Xác nhận chuyến đi liên tục qua ${allFloors.length} tầng: ${allFloors.join(', ')}?`)) {
      addLog('Hủy bỏ chuyến đi', 'system');
      return;
    }
    
    if (!performSafetyCheck()) return;
    
    setIsMoving(true);
    addLog(`Bắt đầu chuyến đi liên tục qua các tầng: ${allFloors.join(', ')}`, 'system');
    
    for (const floor of allFloors) {
      if (floor !== currentFloor) {
        const moved = await moveToFloor(floor);
        if (!moved) break;
      }
      
      await openDoors();
      addLog(`Đã đến tầng ${floor}`, 'success');
      
      // Pickup if any pending
      const peopleToPickup = pendingPeople.filter(p => p.pickup === floor);
      if (peopleToPickup.length > 0) {
        let addedWeight = 0;
        const addedPeople = [];
        peopleToPickup.forEach(person => {
          if (currentWeight + person.weight <= MAX_WEIGHT && people.length + 1 <= MAX_PEOPLE) {
            addedPeople.push(person);
            addedWeight += person.weight;
          } else {
            addLog(`Không đón được ${person.weight} kg tại tầng ${floor}: Quá tải hoặc quá số người`, 'warning');
          }
        });
        setPeople(prev => [...prev, ...addedPeople]);
        setCurrentWeight(prev => prev + addedWeight);
        setPendingPeople(prev => prev.filter(p => p.pickup !== floor));
        addLog(`Đã đón ${addedPeople.length} người, tăng ${addedWeight} kg`, 'success');
      }
      
      // Drop people with this destination
      const peopleToDrop = people.filter(p => p.dest === floor);
      
      if (peopleToDrop.length > 0) {
        let totalDropWeight = 0;
        peopleToDrop.forEach(person => {
          totalDropWeight += person.weight;
        });
        
        setPeople(prev => prev.filter(p => p.dest !== floor));
        setCurrentWeight(prev => prev - totalDropWeight);
        
        addLog(`Trả ${peopleToDrop.length} người tại tầng ${floor}, giảm ${totalDropWeight} kg`, 'success');
      } else {
        addLog(`Không có khách xuống tầng ${floor}`, 'system');
      }
      
      await delay(2000);
      
      const closed = await closeDoors();
      if (!closed) break;
    }
    
    setIsMoving(false);
    setTotalTrips(prev => prev + 1);
    
    const newEfficiency = Math.max(85, 100 - (energyConsumption * 0.5 + (currentWeight > 900 ? 10 : 0)));
    setEfficiencyScore(newEfficiency);
    
    addLog('Hoàn thành chuyến đi liên tục. Thang máy sẵn sàng cho chuyến tiếp theo.', 'success');
    playSound('arrival');
  };
  
  // Safety check
  const performSafetyCheck = () => {
    if (currentWeight > MAX_WEIGHT) {
      addLog('Rủi ro: Quá tải! Không thể vận hành.', 'error');
      setEmergencyPanel({ show: true, message: 'Quá tải! Vui lòng giảm số người trong thang máy.' });
      return false;
    }
    
    if (Math.random() < 0.005) {
      handleSystemFailure();
      return false;
    }
    
    return true;
  };
  
  // Failure handlers
  const handleMotorFailure = (floor) => {
    addLog(`Rủi ro: Motor gặp vấn đề do tải nặng → Dừng khẩn cấp tại tầng ${floor}.`, 'error');
    setEmergencyPanel({ show: true, message: 'Motor gặp sự cố! Gọi cứu hộ (mô phỏng). Reset thang máy để tiếp tục.' });
    setIsMoving(false);
  };
  
  const handleDoorMalfunction = () => {
    addLog('Rủi ro: Cửa không đóng do an toàn. Không di chuyển.', 'error');
    setEmergencyPanel({ show: true, message: 'Cửa không đóng được! Kiểm tra sensor và thử đóng cửa thủ công.' });
    setIsMoving(false);
  };
  
  const handleSystemFailure = () => {
    addLog('Rủi ro: Mất điện → Thang máy dừng đột ngột.', 'error');
    setEmergencyPanel({ show: true, message: 'Mất điện! Sử dụng phanh khẩn cấp (auto). Chờ reset hoặc gọi kỹ thuật.' });
    setIsMoving(false);
  };
  
  // Reset system
  const resetSystem = () => {
    setCurrentFloor(1);
    setCurrentWeight(0);
    setPeople([]);
    setPendingPeople([]);
    setIsMoving(false);
    setDoorsOpen(true);
    setEnergyConsumption(0);
    setTotalTrips(0);
    setEfficiencyScore(98.5);
    setWeightInput('');
    setSelectedPickup(null);
    setSelectedDest(null);
    setErrorMessage('');
    setEmergencyPanel({ show: false, message: '' });
    setLogs([]);
    
    addLog('Hệ thống đã được reset. AI engine đang khởi động lại...', 'system');
  };
  
  // Calculate capacity percentage
  const capacityPercent = (currentWeight / MAX_WEIGHT) * 100;
  const remaining = MAX_WEIGHT - currentWeight;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 shadow-2xl">
          <h1 className="text-3xl font-bold mb-2">🚀 Advanced Smart Elevator System</h1>
          <div className="flex gap-6 text-sm">
            <div>AI Status: <span className="text-green-400">● Active</span></div>
            <div>Cloud: <span className="text-green-400">● Connected</span></div>
            <div>Efficiency: <span className="text-yellow-400">{efficiencyScore.toFixed(1)}%</span></div>
            <div>Total Trips: <span className="text-blue-300">{totalTrips}</span></div>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Elevator Display */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Activity size={20} />
              Thang Máy
            </h2>
            
            {/* Elevator Cabin */}
            <div className="relative bg-gradient-to-b from-slate-700 to-slate-800 rounded-lg p-6 mb-4 border-4 border-blue-500">
              <div className="text-center">
                <div className="text-6xl font-bold text-blue-400 mb-2">{currentFloor}</div>
                <div className="text-sm text-gray-400">Tầng hiện tại</div>
              </div>
              
              {/* Doors indicator */}
              <div className="mt-4 flex gap-2 justify-center">
                <div className={`w-20 h-32 bg-gradient-to-r ${doorsOpen ? 'from-slate-600' : 'from-yellow-600'} rounded transition-all duration-500 ${doorsOpen ? 'translate-x-[-10px]' : ''}`}></div>
                <div className={`w-20 h-32 bg-gradient-to-l ${doorsOpen ? 'from-slate-600' : 'from-yellow-600'} rounded transition-all duration-500 ${doorsOpen ? 'translate-x-[10px]' : ''}`}></div>
              </div>
              
              <div className="text-center mt-2 text-sm">
                {doorsOpen ? '🔓 Cửa Mở' : '🔒 Cửa Đóng'}
              </div>
            </div>
            
            {/* Capacity */}
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-semibold">Tải Trọng</span>
                <span className="text-blue-400">{currentWeight} kg</span>
              </div>
              
              <div className="bg-slate-600 rounded-full h-6 overflow-hidden mb-2">
                <div 
                  className={`h-full transition-all duration-300 ${
                    capacityPercent > 90 ? 'bg-red-500' : 
                    capacityPercent > 70 ? 'bg-yellow-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(capacityPercent, 100)}%` }}
                ></div>
              </div>
              
              <div className="text-sm text-gray-300">
                {remaining >= 0 ? `Còn chứa: ${remaining} kg` : `Quá tải: ${Math.abs(remaining)} kg`}
              </div>
              
              <div className="text-sm text-gray-400 mt-2">
                Số người: {people.length} / {MAX_PEOPLE}
              </div>
            </div>
          </div>
          
          {/* Sensors */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl mt-6">
            <h3 className="text-lg font-bold mb-4">IoT Sensors</h3>
            
            <div className="space-y-3">
              {Object.entries(sensors).map(([key, sensor]) => (
                <div key={key} className="flex justify-between items-center bg-slate-700 rounded p-3">
                  <span className="capitalize">{key}</span>
                  <div className="text-right">
                    <div className="font-semibold">{sensor.value} {key === 'weight' ? 'kg' : key === 'temperature' ? '°C' : key === 'vibration' ? 'g' : 'V'}</div>
                    <div className={`text-xs ${
                      sensor.status === 'safe' ? 'text-green-400' :
                      sensor.status === 'warning' ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {sensor.status === 'safe' ? '● Normal' : sensor.status === 'warning' ? '● Warning' : '● Critical'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Middle Panel - Controls */}
        <div className="lg:col-span-1">
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl mb-6">
            <h2 className="text-xl font-bold mb-4">Thêm Người</h2>
            
            {errorMessage && (
              <div className="bg-red-500 text-white p-3 rounded mb-4 text-sm">
                {errorMessage}
              </div>
            )}
            
            {/* Weight Input */}
            <div className="mb-4">
              <label className="block text-sm mb-2">Cân nặng (kg)</label>
              <input
                type="number"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addPerson()}
                disabled={isMoving}
                placeholder="1-200 kg"
                min="1"
                max="200"
                className="w-full bg-slate-700 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
            </div>
            
            {/* Pickup Floor */}
            <div className="mb-4">
              <label className="block text-sm mb-2">Tầng Đón</label>
              <div className="grid grid-cols-5 gap-2">
                {FLOORS.map(floor => (
                  <button
                    key={`pickup-${floor}`}
                    onClick={() => setSelectedPickup(floor)}
                    disabled={isMoving}
                    className={`py-3 rounded font-semibold transition-all ${
                      selectedPickup === floor
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-700 hover:bg-slate-600'
                    } disabled:opacity-50`}
                  >
                    {floor}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Destination Floor */}
            <div className="mb-4">
              <label className="block text-sm mb-2">Tầng Đi</label>
              <div className="grid grid-cols-5 gap-2">
                {FLOORS.map(floor => (
                  <button
                    key={`dest-${floor}`}
                    onClick={() => setSelectedDest(floor)}
                    disabled={isMoving}
                    className={`py-3 rounded font-semibold transition-all ${
                      selectedDest === floor
                        ? 'bg-green-500 text-white'
                        : 'bg-slate-700 hover:bg-slate-600'
                    } disabled:opacity-50`}
                  >
                    {floor}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Add Person Button */}
            <button
              onClick={addPerson}
              disabled={isMoving}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 py-3 rounded font-bold hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <User className="inline mr-2" size={20} />
              Thêm Người
            </button>
          </div>
          
          {/* Movement Controls */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Điều Khiển</h2>
            
            <div className="space-y-3">
              <button
                onClick={startPickup}
                disabled={pickupFloors.length === 0 || isMoving}
                className="w-full bg-yellow-500 py-3 rounded font-bold hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Đón Khách ({pickupFloors.length})
              </button>
              
              <button
                onClick={startMovement}
                disabled={destinationFloors.length === 0 || people.length === 0 || isMoving}
                className="w-full bg-green-500 py-3 rounded font-bold hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Đi ({destinationFloors.length})
              </button>
              
              <button
                onClick={startContinuousTrip}
                disabled={(pickupFloors.length === 0 && destinationFloors.length === 0) || isMoving}
                className="w-full bg-purple-500 py-3 rounded font-bold hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Chuyến Đi Liên Tục
              </button>
              
              <button
                onClick={resetSystem}
                className="w-full bg-red-500 py-3 rounded font-bold hover:bg-red-600 transition-all"
              >
                Reset Hệ Thống
              </button>
            </div>
          </div>
        </div>
        
        {/* Right Panel - People List & Logs */}
        <div className="lg:col-span-1">
          {/* Pending People List */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl mb-6">
            <h2 className="text-xl font-bold mb-4">Danh Sách Chờ Đón</h2>
            
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {pendingPeople.length === 0 ? (
                <div className="text-center text-gray-400 py-4">
                  <User size={32} className="mx-auto mb-2 opacity-50" />
                  <div>Chưa có ai chờ đón</div>
                </div>
              ) : (
                pendingPeople.map(person => (
                  <div key={person.id} className="bg-slate-700 rounded p-3 flex justify-between items-center">
                    <div className="text-sm">
                      <div className="font-semibold">{person.weight} kg</div>
                      <div className="text-gray-400 text-xs">
                        Đón: Tầng {person.pickup} → Đi: Tầng {person.dest}
                      </div>
                    </div>
                    <button
                      onClick={() => removePerson(person.id, true)}
                      disabled={isMoving}
                      className="text-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
          
          {/* People List */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl mb-6">
            <h2 className="text-xl font-bold mb-4">Danh Sách Trong Thang Máy</h2>
            
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {people.length === 0 ? (
                <div className="text-center text-gray-400 py-4">
                  <User size={32} className="mx-auto mb-2 opacity-50" />
                  <div>Chưa có ai trong thang máy</div>
                </div>
              ) : (
                people.map(person => (
                  <div key={person.id} className="bg-slate-700 rounded p-3 flex justify-between items-center">
                    <div className="text-sm">
                      <div className="font-semibold">{person.weight} kg</div>
                      <div className="text-gray-400 text-xs">
                        Đón: Tầng {person.pickup} → Đi: Tầng {person.dest}
                      </div>
                    </div>
                    <button
                      onClick={() => removePerson(person.id)}
                      disabled={isMoving}
                      className="text-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
            
            {(people.length > 0 || pendingPeople.length > 0) && (
              <div className="mt-4 pt-4 border-t border-slate-600">
                <div className="text-sm">
                  <div>Tầng đón: {pickupFloors.length > 0 ? pickupFloors.join(', ') : 'Không có'}</div>
                  <div>Tầng đi: {destinationFloors.length > 0 ? destinationFloors.join(', ') : 'Không có'}</div>
                </div>
              </div>
            )}
          </div>
          
          {/* Activity Log */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Activity Log</h2>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {logs.length === 0 ? (
                <div className="text-center text-gray-400 py-4">
                  <Activity size={32} className="mx-auto mb-2 opacity-50" />
                  <div className="text-sm">Chưa có hoạt động</div>
                </div>
              ) : (
                logs.map((log, index) => (
                  <div 
                    key={index} 
                    className={`p-3 rounded text-sm ${
                      log.type === 'error' ? 'bg-red-900/50' :
                      log.type === 'warning' ? 'bg-yellow-900/50' :
                      log.type === 'success' ? 'bg-green-900/50' :
                      'bg-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="flex-1">{log.message}</span>
                      <span className="text-xs text-gray-400 ml-2">{log.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {logs.length > 0 && (
              <button
                onClick={() => setLogs([])}
                className="w-full mt-4 bg-slate-700 py-2 rounded text-sm hover:bg-slate-600 transition-all"
              >
                Xóa Log
              </button>
            )}
          </div>
          
          {/* Energy Monitor */}
          <div className="bg-slate-800 rounded-lg p-6 shadow-xl mt-6">
            <h3 className="text-lg font-bold mb-4">Energy Monitor</h3>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Tiêu thụ năng lượng</span>
                  <span className="text-blue-400">{energyConsumption.toFixed(2)} kWh</span>
                </div>
                <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                    style={{ width: `${Math.min((energyConsumption / 10) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>Hiệu suất</span>
                <span className="text-green-400">{efficiencyScore.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Emergency Panel */}
      {emergencyPanel.show && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-red-600 rounded-lg p-8 max-w-md w-full shadow-2xl animate-pulse">
            <div className="text-center">
              <AlertTriangle size={64} className="mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-4">KHẨN CẤP!</h2>
              <p className="mb-6">{emergencyPanel.message}</p>
              <button
                onClick={() => {
                  setEmergencyPanel({ show: false, message: '' });
                  resetSystem();
                }}
                className="bg-white text-red-600 px-6 py-3 rounded font-bold hover:bg-gray-100 transition-all"
              >
                Reset Hệ Thống
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartElevatorSystem;