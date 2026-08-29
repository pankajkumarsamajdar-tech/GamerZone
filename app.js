// ==========================================
// 1. APP DATA & STATE (Memory)
// ==========================================
const state = {
    user: { 
        loggedIn: false, 
        phone: '',
        uid: '',
        joinedMatches: [] // Memory of matches the user has joined
    },
    wallet: { deposit: 0, winning: 0, bonus: 0 }
};

// Fake tournaments. Notice roomId and roomPass are 'null' (empty) at first.
const tournaments = [
    { id: 1, title: "Pro Scrims Solo", map: "Bermuda", entry: 15, perKill: 5, prize: 300, joined: 45, total: 50, roomId: null, roomPass: null },
    { id: 2, title: "Squad Cash Cup", map: "Purgatory", entry: 40, perKill: 10, prize: 1000, joined: 24, total: 48, roomId: null, roomPass: null },
    { id: 3, title: "Midnight Rush", map: "Kalahari", entry: 10, perKill: 3, prize: 150, joined: 50, total: 50, roomId: null, roomPass: null }
];


// ==========================================
// 2. UI SYSTEMS (Pop-ups & Toasts)
// ==========================================

// Beautiful sliding notification system
function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Open Wallet Modal
document.getElementById('walletBtn').addEventListener('click', () => {
    document.getElementById('walletModal').classList.remove('hidden');
});

// Open Login Modal (From Top Profile or Bottom Nav)
const openLogin = () => {
    if(state.user.loggedIn) {
        showToast("You are already logged in!");
    } else {
        document.getElementById('loginModal').classList.remove('hidden');
    }
};
document.getElementById('profileBtn').addEventListener('click', openLogin);
document.getElementById('navProfileBtn').addEventListener('click', openLogin);

// Close Modals (The 'X' Button)
document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.add('hidden');
    });
});

// Tab Switching Visuals
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        showToast("Loading matches...");
    });
});


// ==========================================
// 3. LOGIN & OTP SYSTEM LOGIC
// ==========================================
document.getElementById('sendOtpBtn').addEventListener('click', () => {
    const phone = document.getElementById('phoneNumber').value;
    
    if(phone.length !== 10) return showToast("⚠️ Enter a valid 10-digit number");
    
    showToast("SMS sent! Enter any 6 digits to test.");
    document.getElementById('phoneSection').classList.add('hidden');
    document.getElementById('otpSection').classList.remove('hidden');
});

document.getElementById('verifyOtpBtn').addEventListener('click', () => {
    const otp = document.getElementById('otpCode').value;
    const phone = document.getElementById('phoneNumber').value;
    const gameUid = document.getElementById('gameUid').value || 'Not Linked';
    
    if(otp.length < 4) return showToast("⚠️ Invalid OTP");

    // Update App State
    state.user.loggedIn = true;
    state.user.phone = phone;
    state.user.uid = gameUid;
    
    // Update the App Bar UI
    document.getElementById('userName').innerText = phone;
    document.getElementById('userUid').innerText = `UID: ${gameUid}`;
    document.getElementById('userAvatar').innerText = "👤"; 
    
    // Sign-up bonus
    state.wallet.bonus += 10;
    document.getElementById('bonBal').innerText = `₹${state.wallet.bonus}`;
    document.getElementById('totalBalance').innerText = state.wallet.deposit + state.wallet.bonus;
    
    document.getElementById('loginModal').classList.add('hidden');
    showToast("✅ Login Successful! ₹10 Bonus added.");
});


// ==========================================
// 4. TOURNAMENT LOGIC & ROOM ID REVEAL
// ==========================================
function renderTournaments() {
    const grid = document.getElementById('tournamentGrid');
    
    grid.innerHTML = tournaments.map(t => {
        const isFull = t.joined >= t.total;
        const hasJoined = state.user.joinedMatches.includes(t.id);
        
        let actionHTML = '';
        
        // Decide what to show at the bottom of the card
        if (hasJoined) {
            if (t.roomId) {
                // Admin has sent the details! Reveal them!
                actionHTML = `
                    <div class="room-box">
                        <p>ROOM ID</p>
                        <h3>${t.roomId}</h3>
                        <p>PASSWORD</p>
                        <h3>${t.roomPass}</h3>
                        <button class="btn-primary" style="background: #10B981; padding: 10px; font-size: 0.9rem;" onclick="showToast('Room details copied!')">Copy Details</button>
                    </div>
                `;
            } else {
                // User joined, waiting for Admin
                actionHTML = `<div class="waiting-box">⏳ Waiting for Admin to send Room ID...</div>`;
            }
        } else {
            // User hasn't joined yet
            actionHTML = `
                <button class="btn-primary" 
                    ${isFull ? 'style="background: #94A3B8; color: white;" disabled' : `onclick="joinMatch(${t.id}, ${t.entry})"`}>
                    ${isFull ? 'Room Full (' + t.joined + '/' + t.total + ')' : 'Join Now • ₹' + t.entry}
                </button>
            `;
        }

        // Draw the full card
        return `
            <div class="t-card">
                <div class="t-header">
                    <span class="t-title">${t.title}</span>
                    <span class="t-badge">${t.map}</span>
                </div>
                <div class="t-grid">
                    <div><p>Entry</p><h4>₹${t.entry}</h4></div>
                    <div><p>Per Kill</p><h4>₹${t.perKill}</h4></div>
                    <div><p>Prize</p><h4>₹${t.prize}</h4></div>
                </div>
                ${actionHTML}
            </div>
        `;
    }).join('');
}

function joinMatch(id, fee) {
    if(!state.user.loggedIn) {
        showToast("⚠️ Please login first!");
        return document.getElementById('loginModal').classList.remove('hidden');
    }

    const totalBal = state.wallet.deposit + state.wallet.winning + state.wallet.bonus;
    
    if(totalBal < fee) {
        showToast("⚠️ Insufficient balance! Add money.");
        return document.getElementById('walletModal').classList.remove('hidden');
    }
    
    // Deduct money
    if (state.wallet.deposit >= fee) {
        state.wallet.deposit -= fee;
    } else {
        state.wallet.bonus -= fee; 
    }
    
    // Update Wallet UI
    document.getElementById('depBal').innerText = `₹${state.wallet.deposit}`;
    document.getElementById('bonBal').innerText = `₹${state.wallet.bonus}`;
    document.getElementById('totalBalance').innerText = state.wallet.deposit + state.wallet.bonus;
    
    // Add match to user's memory and increase joined count
    state.user.joinedMatches.push(id);
    const t = tournaments.find(x => x.id === id);
    t.joined++;
    
    showToast(`✅ Successfully joined! Wait for Room ID.`);
    renderTournaments(); 
}


// ==========================================
// 5. SECRET ADMIN SIMULATOR (TESTING)
// ==========================================
// This creates a floating red button on your screen so you can pretend to be the admin!
const adminBtn = document.createElement('button');
adminBtn.id = "adminTestBtn";
adminBtn.innerText = "🚨 Admin: Send Room ID";
document.body.appendChild(adminBtn);

adminBtn.addEventListener('click', () => {
    // Make sure the user actually joined match 1 before sending it
    if(!state.user.joinedMatches.includes(1)) {
        return showToast("⚠️ Join 'Pro Scrims Solo' first so you can see the Room ID appear!");
    }
    
    // Simulate the Admin typing the Room ID and Password into their backend panel
    tournaments[0].roomId = "84729105"; 
    tournaments[0].roomPass = "Gamer123";
    
    showToast("🚨 ADMIN: Room details sent to all players!");
    renderTournaments(); // Redraw screen to show the new details!
});


// ==========================================
// 6. REAL UPI PAYMENT
// ==========================================
document.getElementById('addMoneyBtn').addEventListener('click', () => {
    const amount = parseInt(document.getElementById('addAmount').value);
    
    if(!amount || amount < 10) return showToast("❌ Minimum deposit is ₹10");

    // ⭐ CHANGE THIS TO YOUR ACTUAL UPI ID
    const yourUpiId = "yournumber@ybl"; 
    const upiLink = `upi://pay?pa=${yourUpiId}&pn=GamerZone&tn=Wallet+Deposit&am=${amount}&cu=INR`;

    showToast("Opening UPI App...");
    
    setTimeout(() => { 
        window.location.href = upiLink; 
        document.getElementById('addAmount').value = ''; 
    }, 1000);
});

// Start the app when the page loads!
renderTournaments();
