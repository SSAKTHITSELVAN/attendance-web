// app.js

/** CONFIGURATION **/
// ⚠️ IMPORTANT: Change this to your deployed API URL
const API_URL = 'http://13.201.73.210:8000/api'; 

// State
const state = {
    user: JSON.parse(localStorage.getItem('userData')) || null,
    userType: localStorage.getItem('userType') || null,
    attendanceId: localStorage.getItem('attendanceId') || null,
    currentScreen: 'login'
};

/** ROUTER **/
function navigate(screenName, params = {}) {
    console.log(`Navigating to: ${screenName}`, params);
    state.currentScreen = screenName;
    state.params = params;
    render();
    window.scrollTo(0, 0);
}

/** API SERVICE **/
async function apiCall(endpoint, method = 'GET', body = null, isFormData = false) {
    const options = {
        method,
        headers: {}
    };

    if (body && !isFormData) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    } else if (body && isFormData) {
        options.body = body;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'API Error');
        return data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    }
}

/** UTILS **/
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.innerText = message;
    toast.style.backgroundColor = type === 'error' ? '#EF4444' : '#10B981';
    toast.className = 'show';
    setTimeout(() => { toast.className = toast.className.replace('show', ''); }, 3000);
}

function getLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject('Geolocation not supported');
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true });
    });
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.clear();
        state.user = null;
        state.userType = null;
        state.attendanceId = null;
        navigate('login');
    }
}

/** RENDER ENGINE **/
function render() {
    const app = document.getElementById('app');
    app.innerHTML = ''; // Clear screen

    // Auth Guard
    if (!state.user && state.currentScreen !== 'login' && state.currentScreen !== 'registerOwner') {
        navigate('login');
        return;
    }

    // Screen Router
    switch (state.currentScreen) {
        case 'login': renderLogin(app); break;
        case 'registerOwner': renderRegisterOwner(app); break;
        case 'ownerDashboard': renderOwnerDashboard(app); break;
        case 'employeeDashboard': renderEmployeeDashboard(app); break;
        case 'manageEmployees': renderManageEmployees(app); break;
        case 'addEmployee': renderAddEmployee(app); break;
        case 'manageProjects': renderManageProjects(app); break;
        case 'addProject': renderAddProject(app); break;
        case 'viewReports': renderViewReports(app); break;
        case 'attendanceHistory': renderAttendanceHistory(app); break;
        case 'attendanceDetails': renderAttendanceDetails(app); break;
        case 'myAttendance': renderMyAttendance(app); break;
        case 'myWorkImages': renderMyWorkImages(app); break;
        case 'uploadWorkImage': renderUploadWorkImage(app); break;
        default: app.innerHTML = '<h1>404 Screen Not Found</h1>';
    }
}

/** SCREENS **/

/* 1. Login Screen */
function renderLogin(root) {
    root.innerHTML = `
        <div style="display:flex; flex-direction:column; justify-content:center; height:100vh; padding:20px;">
            <div class="text-center" style="margin-bottom:40px;">
                <div style="width:80px; height:80px; background:#e0e7ff; border-radius:50%; margin:0 auto 20px; display:flex; align-items:center; justify-content:center; font-size:40px;">🔐</div>
                <h1 style="color:var(--primary); margin-bottom:5px;">Attendance App</h1>
                <p class="text-gray">Secure Login</p>
            </div>
            <div class="input-group">
                <input type="tel" id="phone" class="input-field" placeholder="Enter 10 digit Phone Number" maxlength="10">
            </div>
            <button class="btn btn-primary" onclick="handleLogin('owner')">Login as Owner</button>
            <button class="btn btn-secondary" onclick="handleLogin('employee')">Login as Employee</button>
            <div class="text-center" style="margin-top:20px; border-top:1px solid var(--border); padding-top:20px;">
                <p class="text-gray">New business owner?</p>
                <button class="btn btn-success" onclick="navigate('registerOwner')">Register Here</button>
            </div>
        </div>
    `;
}

async function handleLogin(type) {
    const phone = document.getElementById('phone').value;
    if (phone.length < 10) return showToast('Enter valid phone number', 'error');
    
    try {
        const data = await apiCall('/login', 'POST', { phone_number: phone, user_type: type });
        localStorage.setItem('userData', JSON.stringify(data));
        localStorage.setItem('userType', type);
        state.user = data;
        state.userType = type;
        navigate(type === 'owner' ? 'ownerDashboard' : 'employeeDashboard');
    } catch(e) {}
}

/* 2. Register Owner */
function renderRegisterOwner(root) {
    root.innerHTML = `
        <div class="header">
            <h2 class="header-title">Register Owner</h2>
            <button onclick="navigate('login')" style="background:none; border:none; color:white; font-size:24px;">✕</button>
        </div>
        <div class="card">
            <div class="input-group">
                <label class="input-label">Company Name</label>
                <input id="regCompany" class="input-field" placeholder="e.g. Acme Inc">
            </div>
            <div class="input-group">
                <label class="input-label">Owner Name</label>
                <input id="regName" class="input-field" placeholder="Full Name">
            </div>
            <div class="input-group">
                <label class="input-label">Phone Number</label>
                <input id="regPhone" class="input-field" type="tel" placeholder="10 digits">
            </div>
            <div class="input-group">
                <label class="input-label">Address</label>
                <input id="regAddress" class="input-field" placeholder="Business Address">
            </div>
            <button class="btn btn-primary" onclick="handleRegister()">Register Business</button>
        </div>
    `;
}

async function handleRegister() {
    const body = {
        company_name: document.getElementById('regCompany').value,
        owner_name: document.getElementById('regName').value,
        phone_number: document.getElementById('regPhone').value,
        address: document.getElementById('regAddress').value
    };
    try {
        await apiCall('/owner/register', 'POST', body);
        showToast('Registration successful! Please login.');
        navigate('login');
    } catch(e) {}
}

/* 3. Owner Dashboard */
async function renderOwnerDashboard(root) {
    root.innerHTML = `
        <div class="header">
            <div>
                <div class="header-subtitle">Welcome</div>
                <div class="header-title">${state.user.company}</div>
            </div>
            <button onclick="logout()" style="background:none; border:none; color:white; font-size:24px;">↪️</button>
        </div>
        <div class="grid-2">
            <button class="btn card" onclick="navigate('manageEmployees')" style="color:var(--primary); flex-direction:column; padding:20px;">
                <span style="font-size:30px;">👥</span> Employees
            </button>
            <button class="btn card" onclick="navigate('manageProjects')" style="color:var(--secondary); flex-direction:column; padding:20px;">
                <span style="font-size:30px;">📍</span> Projects
            </button>
            <button class="btn card" onclick="navigate('viewReports')" style="color:var(--success); flex-direction:column; padding:20px;">
                <span style="font-size:30px;">📊</span> Reports
            </button>
            <button class="btn card" onclick="navigate('attendanceHistory')" style="color:var(--warning); flex-direction:column; padding:20px;">
                <span style="font-size:30px;">📅</span> History
            </button>
        </div>
        <h3 style="margin-left:16px;">Today's Activity</h3>
        <div id="dashboardList">Loading...</div>
    `;

    try {
        const data = await apiCall(`/attendance/today/${state.user.user_id}`);
        const list = document.getElementById('dashboardList');
        if (data.length === 0) {
            list.innerHTML = '<div class="text-center text-gray" style="padding:20px;">No activity today</div>';
            return;
        }
        list.innerHTML = data.map(item => `
            <div class="card" onclick="navigate('attendanceDetails', {attendance: ${JSON.stringify(item).replace(/"/g, '&quot;')}})">
                <div class="flex-row">
                    <strong>${item.employee_name}</strong>
                    <span class="badge ${item.status === 'checked_in' ? 'badge-success' : 'badge-gray'}">
                        ${item.status === 'checked_in' ? 'Working' : 'Done'}
                    </span>
                </div>
                <div class="text-gray" style="margin-top:5px;">
                    📍 ${item.project_name} <br>
                    ⏰ In: ${new Date(item.check_in_time).toLocaleTimeString()}
                </div>
            </div>
        `).join('');
    } catch(e) {}
}

/* 4. Employee Dashboard */
function renderEmployeeDashboard(root) {
    const isCheckedIn = !!state.attendanceId;
    
    root.innerHTML = `
        <div class="header">
            <div>
                <div class="header-subtitle">Welcome</div>
                <div class="header-title">${state.user.name}</div>
            </div>
            <button onclick="logout()" style="background:none; border:none; color:white; font-size:24px;">↪️</button>
        </div>
        
        <div class="card text-center" style="padding:40px 20px;">
            <div style="font-size:60px; margin-bottom:10px;">${isCheckedIn ? '👷' : '😴'}</div>
            <h2 style="margin:0; color: ${isCheckedIn ? 'var(--success)' : 'var(--dark)'}">
                ${isCheckedIn ? 'CURRENTLY WORKING' : 'NOT CHECKED IN'}
            </h2>
            ${isCheckedIn ? '<p class="text-gray">Remember to upload photos</p>' : '<p class="text-gray">Start your day</p>'}
        </div>

        <div style="padding: 16px;">
            ${!isCheckedIn ? `
                <button class="btn btn-success" style="padding: 25px; font-size: 20px;" onclick="handleCheckIn()">
                    👆 CHECK IN
                </button>
            ` : `
                <button class="btn btn-primary" onclick="navigate('uploadWorkImage')">📷 Upload Work Photo</button>
                <button class="btn btn-danger" onclick="handleCheckOut()">🛑 Check Out</button>
            `}
        </div>

        <div class="grid-2">
            <button class="btn card" onclick="navigate('myAttendance')" style="color:var(--dark)">📅 My History</button>
            <button class="btn card" onclick="navigate('myWorkImages')" style="color:var(--dark)">🖼️ My Photos</button>
        </div>
    `;
}

async function handleCheckIn() {
    try {
        showToast('Getting location...');
        const loc = await getLocation();
        const res = await apiCall('/attendance/checkin', 'POST', {
            employee_id: state.user.user_id,
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude
        });
        localStorage.setItem('attendanceId', res.id);
        state.attendanceId = res.id;
        showToast(`Checked in at ${res.project_name}`);
        render();
    } catch(e) {}
}

async function handleCheckOut() {
    try {
        showToast('Getting location...');
        const loc = await getLocation();
        const res = await apiCall('/attendance/checkout', 'POST', {
            attendance_id: state.attendanceId,
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude
        });
        localStorage.removeItem('attendanceId');
        state.attendanceId = null;
        showToast(`Checked out! Hours: ${res.total_hours}`);
        render();
    } catch(e) {}
}

/* 5. Manage Employees */
async function renderManageEmployees(root) {
    root.innerHTML = `
        <div class="header">
            <button onclick="navigate('ownerDashboard')" style="background:none; border:none; color:white; font-size:24px; margin-right:10px;">←</button>
            <h2 class="header-title" style="flex:1;">Employees</h2>
            <button onclick="navigate('addEmployee')" style="background:none; border:none; color:white; font-size:24px;">+</button>
        </div>
        <div id="empList" style="padding-bottom:80px;">Loading...</div>
    `;
    try {
        const data = await apiCall(`/employee/list/${state.user.user_id}`);
        const list = document.getElementById('empList');
        if(data.length === 0) { list.innerHTML = '<p class="text-center text-gray">No employees yet</p>'; return; }
        
        list.innerHTML = data.map(emp => `
            <div class="card">
                <div style="font-weight:bold; font-size:18px;">${emp.name}</div>
                <div class="text-gray">📞 ${emp.phone_number}</div>
                <div class="text-gray">📍 ${emp.address}</div>
            </div>
        `).join('');
    } catch(e) {}
}

/* 6. Add Employee */
function renderAddEmployee(root) {
    root.innerHTML = `
        <div class="header"><h2 class="header-title">Add Employee</h2><button onclick="navigate('manageEmployees')" style="background:none;border:none;color:white;">✕</button></div>
        <div class="card">
            <div class="input-group"><label class="input-label">Name</label><input id="empName" class="input-field"></div>
            <div class="input-group"><label class="input-label">Phone</label><input id="empPhone" class="input-field" type="tel" maxlength="10"></div>
            <div class="input-group"><label class="input-label">Address</label><input id="empAddr" class="input-field"></div>
            <button class="btn btn-primary" onclick="submitEmployee()">Add Employee</button>
        </div>
    `;
}
async function submitEmployee() {
    try {
        await apiCall('/employee/create', 'POST', {
            name: document.getElementById('empName').value,
            phone_number: document.getElementById('empPhone').value,
            address: document.getElementById('empAddr').value,
            owner_id: state.user.user_id
        });
        showToast('Employee added');
        navigate('manageEmployees');
    } catch(e) {}
}

/* 7. Manage Projects */
async function renderManageProjects(root) {
    root.innerHTML = `
        <div class="header">
            <button onclick="navigate('ownerDashboard')" style="background:none; border:none; color:white; font-size:24px; margin-right:10px;">←</button>
            <h2 class="header-title" style="flex:1;">Projects</h2>
            <button onclick="navigate('addProject')" style="background:none; border:none; color:white; font-size:24px;">+</button>
        </div>
        <div id="projList">Loading...</div>
    `;
    try {
        const data = await apiCall(`/project/list/${state.user.user_id}`);
        const list = document.getElementById('projList');
        if(data.length === 0) { list.innerHTML = '<p class="text-center text-gray">No projects yet</p>'; return; }
        
        list.innerHTML = data.map(p => `
            <div class="card">
                <div class="flex-row">
                    <div style="font-weight:bold;">${p.project_name}</div>
                    <button class="badge ${p.is_active ? 'badge-success' : 'badge-gray'}" onclick="toggleProject('${p.id}', ${p.is_active})">
                        ${p.is_active ? 'Active' : 'Inactive'}
                    </button>
                </div>
                <div class="text-gray" style="font-size:12px; margin-top:5px;">${p.location}</div>
                <div class="text-gray" style="font-size:12px;">Radius: ${p.radius}m</div>
            </div>
        `).join('');
    } catch(e) {}
}

async function toggleProject(id, currentStatus) {
    try {
        await apiCall(`/project/${id}/status?is_active=${!currentStatus}`, 'PUT');
        renderManageProjects(document.getElementById('app'));
    } catch(e) {}
}

/* 8. Add Project */
function renderAddProject(root) {
    root.innerHTML = `
        <div class="header"><h2 class="header-title">Add Project</h2><button onclick="navigate('manageProjects')" style="background:none;border:none;color:white;">✕</button></div>
        <div class="card">
            <div class="input-group"><label class="input-label">Project Name</label><input id="pName" class="input-field"></div>
            <div class="input-group"><label class="input-label">Location Name</label><input id="pLoc" class="input-field"></div>
            <div class="input-group">
                <label class="input-label">Coordinates</label>
                <div class="flex-row">
                    <input id="pLat" class="input-field" placeholder="Lat" style="width:48%" readonly>
                    <input id="pLon" class="input-field" placeholder="Lon" style="width:48%" readonly>
                </div>
            </div>
            <button class="btn btn-secondary" onclick="captureProjectLoc()">📍 Capture Current Location</button>
            <div class="input-group"><label class="input-label">Radius (meters)</label><input id="pRad" class="input-field" value="100" type="number"></div>
            <button class="btn btn-primary" onclick="submitProject()">Create Project</button>
        </div>
    `;
}
async function captureProjectLoc() {
    try {
        const loc = await getLocation();
        document.getElementById('pLat').value = loc.coords.latitude;
        document.getElementById('pLon').value = loc.coords.longitude;
        showToast('Location captured');
    } catch(e) {}
}
async function submitProject() {
    try {
        await apiCall('/project/create', 'POST', {
            project_name: document.getElementById('pName').value,
            location: document.getElementById('pLoc').value,
            latitude: parseFloat(document.getElementById('pLat').value),
            longitude: parseFloat(document.getElementById('pLon').value),
            radius: parseFloat(document.getElementById('pRad').value),
            owner_id: state.user.user_id
        });
        showToast('Project created');
        navigate('manageProjects');
    } catch(e) {}
}

/* 9. Upload Work Image */
function renderUploadWorkImage(root) {
    root.innerHTML = `
        <div class="header">
            <button onclick="navigate('employeeDashboard')" style="background:none; border:none; color:white; font-size:24px;">←</button>
            <h2 class="header-title" style="flex:1; text-align:center;">Upload Photo</h2>
            <div style="width:24px;"></div>
        </div>
        <div class="card text-center">
            <p class="text-gray">Take a photo of your work</p>
            <input type="file" id="cameraInput" accept="image/*" capture="environment" class="hidden" onchange="previewImage(this)">
            <button class="btn btn-primary" onclick="document.getElementById('cameraInput').click()">📷 Take Photo</button>
            <br>
            <img id="preview" style="max-width:100%; border-radius:12px; display:none; margin-bottom:10px;">
            <button id="uploadBtn" class="btn btn-success hidden" onclick="uploadImageAction()">Upload Now</button>
        </div>
    `;
}

function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.getElementById('preview');
            img.src = e.target.result;
            img.style.display = 'block';
            document.getElementById('uploadBtn').classList.remove('hidden');
        };
        reader.readAsDataURL(input.files[0]);
    }
}

async function uploadImageAction() {
    const input = document.getElementById('cameraInput');
    const file = input.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async function () {
        try {
            const formData = new FormData();
            formData.append('attendance_id', state.attendanceId);
            formData.append('employee_id', state.user.user_id);
            formData.append('image', reader.result);
            await apiCall('/workimage/upload', 'POST', formData, true);
            showToast('Uploaded!');
            navigate('employeeDashboard');
        } catch(e) {}
    };
}

/* 10. My Attendance */
async function renderMyAttendance(root) {
    root.innerHTML = `
        <div class="header"><button onclick="navigate('employeeDashboard')" style="background:none;border:none;color:white;font-size:24px;">←</button><h2 class="header-title">My History</h2><div style="width:24px;"></div></div>
        <div id="histList">Loading...</div>
    `;
    try {
        const data = await apiCall(`/attendance/employee/${state.user.user_id}?period=month`);
        const list = document.getElementById('histList');
        if(data.length === 0) { list.innerHTML = '<p class="text-center text-gray">No records this month</p>'; return; }
        list.innerHTML = data.map(item => `
            <div class="card">
                <div class="flex-row">
                    <strong>${new Date(item.check_in_time).toLocaleDateString()}</strong>
                    <span class="badge ${item.status === 'checked_in' ? 'badge-success' : 'badge-gray'}">${item.status}</span>
                </div>
                <div class="text-gray">In: ${new Date(item.check_in_time).toLocaleTimeString()}</div>
                ${item.check_out_time ? `<div class="text-gray">Out: ${new Date(item.check_out_time).toLocaleTimeString()}</div>` : ''}
                ${item.total_hours ? `<div><strong>${item.total_hours} hrs</strong></div>` : ''}
            </div>
        `).join('');
    } catch(e) {}
}

/* 11. My Work Images */
async function renderMyWorkImages(root) {
    root.innerHTML = `
        <div class="header"><button onclick="navigate('employeeDashboard')" style="background:none;border:none;color:white;font-size:24px;">←</button><h2 class="header-title">My Photos</h2><div style="width:24px;"></div></div>
        <div id="imgGrid" class="grid-2">Loading...</div>
    `;
    try {
        const data = await apiCall(`/workimage/employee/${state.user.user_id}`);
        const grid = document.getElementById('imgGrid');
        if(data.length === 0) { grid.innerHTML = '<p class="text-center text-gray">No photos found</p>'; return; }
        grid.innerHTML = data.map(img => `
            <div style="border-radius:12px; overflow:hidden; box-shadow:0 2px 4px rgba(0,0,0,0.1);">
                <img src="${img.image_data}" style="width:100%; height:150px; object-fit:cover;">
                <div style="padding:5px; font-size:10px; text-align:center;">${new Date(img.uploaded_at).toLocaleDateString()}</div>
            </div>
        `).join('');
    } catch(e) {}
}

/* 12. Attendance Details (Shared) */
async function renderAttendanceDetails(root) {
    const item = state.params.attendance;
    root.innerHTML = `
        <div class="header"><button onclick="navigate('${state.userType === 'owner' ? 'ownerDashboard' : 'myAttendance'}')" style="background:none;border:none;color:white;font-size:24px;">←</button><h2 class="header-title">Details</h2><div style="width:24px;"></div></div>
        <div class="card">
            <h2>${item.employee_name}</h2>
            <p><strong>Project:</strong> ${item.project_name}</p>
            <p><strong>Date:</strong> ${new Date(item.check_in_time).toDateString()}</p>
            <hr>
            <div class="flex-row"><span>🟢 In</span> <span>${new Date(item.check_in_time).toLocaleTimeString()}</span></div>
            ${item.check_out_time ? `<div class="flex-row"><span>🔴 Out</span> <span>${new Date(item.check_out_time).toLocaleTimeString()}</span></div>` : ''}
            ${item.total_hours ? `<div class="text-center" style="margin-top:10px; font-size:20px; font-weight:bold;">${item.total_hours} Hours</div>` : ''}
        </div>
        <h3 style="margin-left:16px;">Work Photos</h3>
        <div id="detailImages" class="grid-2">Loading...</div>
    `;
    try {
        const imgs = await apiCall(`/workimage/attendance/${item.id}`);
        const grid = document.getElementById('detailImages');
        if(imgs.length === 0) { grid.innerHTML = '<p class="text-center text-gray">No photos uploaded</p>'; return; }
        grid.innerHTML = imgs.map(img => `
            <img src="${img.image_data}" style="width:100%; height:150px; object-fit:cover; border-radius:12px;">
        `).join('');
    } catch(e) {}
}

/* 13. View Reports (Owner) */
async function renderViewReports(root) {
    root.innerHTML = `
        <div class="header"><button onclick="navigate('ownerDashboard')" style="background:none;border:none;color:white;font-size:24px;">←</button><h2 class="header-title">Reports</h2><div style="width:24px;"></div></div>
        <div class="card">
            <div class="input-group">
                <label class="input-label">Select Employee</label>
                <select id="repEmp" class="input-field"><option>Loading...</option></select>
            </div>
            <div class="input-group">
                <label class="input-label">Hourly Rate</label>
                <input id="repRate" class="input-field" type="number" value="100">
            </div>
            <button class="btn btn-primary" onclick="generateReport()">Generate</button>
        </div>
        <div id="reportResult"></div>
    `;
    try {
        const emps = await apiCall(`/employee/list/${state.user.user_id}`);
        const select = document.getElementById('repEmp');
        select.innerHTML = emps.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    } catch(e) {}
}

async function generateReport() {
    const empId = document.getElementById('repEmp').value;
    const rate = document.getElementById('repRate').value;
    try {
        const [summary, salary] = await Promise.all([
            apiCall(`/reports/employee/${empId}/summary`),
            apiCall(`/reports/salary/${empId}?hourly_rate=${rate}`)
        ]);
        
        document.getElementById('reportResult').innerHTML = `
            <div class="card" style="background:var(--success); color:white;">
                <h3 style="margin:0;">Total Salary</h3>
                <div style="font-size:32px; font-weight:bold;">₹${salary.total_salary}</div>
                <div>${salary.total_hours} hrs x ₹${rate}</div>
            </div>
            <div class="card">
                <h3>Work Summary</h3>
                <div class="flex-row"><span>Days Worked:</span> <strong>${summary.total_days_worked}</strong></div>
                <div class="flex-row"><span>Total Hours:</span> <strong>${summary.total_hours}</strong></div>
            </div>
        `;
    } catch(e) {}
}

/* 14. Attendance History (Owner) */
async function renderAttendanceHistory(root) {
    // Reusing the reports logic for simplicity in this demo
    // Ideally this has date pickers etc.
    renderViewReports(root); 
}

// Init
render();