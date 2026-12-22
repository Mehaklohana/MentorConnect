// =====================================================================
// sync.js — cross-browser sync of messages, connect requests and
// notifications through the API server. localStorage stays the cache;
// outgoing items are pushed to /api/sync and pulls are merged back in,
// so users on ngrok links see each other's activity.
// =====================================================================

var syncKnownIds = {}; // id -> true, avoids duplicate merge/push
var syncBusy = false;
var onlinePresenceMap = {};

function isUserOnline(email) {
    if (!email) return false;
    var ts = onlinePresenceMap[String(email).toLowerCase()];
    if (!ts) return false;
    return (Date.now() - new Date(ts).getTime()) < 30000;
}

function syncPushPresence() {
    if (!syncEnabledNow() || typeof currentUser === 'undefined' || !currentUser || !currentUser.email) return;
    var email = currentUser.email.toLowerCase();
    var nowIso = new Date().toISOString();
    onlinePresenceMap[email] = nowIso;
    var item = {
        id: 'pres:' + email + ':' + Math.floor(Date.now() / 8000),
        kind: 'presence',
        at: nowIso,
        data: { email: email, at: nowIso }
    };
    if (syncKnownIds[item.id]) return;
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncUserEmail(id) {
    try {
        var u = (typeof getUsers === 'function' ? getUsers() : []).find(function (x) { return x.id === id; });
        return u ? (u.email || '').toLowerCase() : String(id || '');
    } catch (e) { return String(id || ''); }
}

function syncUserId(email) {
    if (!email) return null;
    try {
        var u = (typeof getUsers === 'function' ? getUsers() : []).find(function (x) { return (x.email || '').toLowerCase() === String(email).toLowerCase(); });
        return u ? u.id : null;
    } catch (e) { return null; }
}

function syncDeletedMessageIds() {
    try { return JSON.parse(localStorage.getItem('mentorconnect_deleted_messages') || '[]'); }
    catch (e) { return []; }
}

function syncRemember(id) { syncKnownIds[id] = true; }

function syncPushCallSignal(signal) {
    if (!syncEnabledNow() || !signal || !signal.to || !signal.from) return;
    var item = {
        id: 'call:' + signal.kind + ':' + signal.callId + ':' + Date.now() + ':' + Math.random().toString(36).slice(2),
        kind: 'call-signal', at: new Date().toISOString(),
        data: { fromEmail: syncUserEmail(signal.from), toEmail: syncUserEmail(signal.to), signal: signal }
    };
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncPushAvailability(mentorId, schedule) {
    if (!syncEnabledNow() || !mentorId || !schedule) return;
    var item = {
        id: 'avail:' + mentorId + ':' + Date.now(),
        kind: 'availability',
        at: new Date().toISOString(),
        data: { mentorEmail: syncUserEmail(mentorId), schedule: schedule }
    };
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncPushSession(session) {
    if (!syncEnabledNow() || !session || !session.studentId || !session.mentorId) return;
    var item = {
        id: 'sess:' + session.id + ':' + (session.status || 'pending') + ':' + Date.now(),
        kind: 'session',
        at: new Date().toISOString(),
        data: {
            id: session.id,
            studentEmail: syncUserEmail(session.studentId),
            mentorEmail: syncUserEmail(session.mentorId),
            date: session.date,
            time: session.time,
            callType: session.callType || 'video',
            topic: session.topic || 'Mentorship session',
            status: session.status || 'pending',
            reviewed: !!session.reviewed,
            createdAt: session.createdAt || new Date().toISOString()
        }
    };
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncPushUserProfile(user) {
    if (!syncEnabledNow() || !user || !user.email) return;
    var item = {
        id: 'uprof:' + user.email.toLowerCase() + ':' + (user.role || 'student') + ':' + Date.now(),
        kind: 'user-profile',
        at: new Date().toISOString(),
        data: {
            id: user.id,
            email: user.email.toLowerCase(),
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            role: user.role || 'student',
            position: user.position || '',
            company: user.company || '',
            experience: user.experience || '',
            university: user.university || '',
            major: user.major || '',
            year: user.year || '',
            bio: user.bio || '',
            skills: Array.isArray(user.skills) ? user.skills : [],
            interests: Array.isArray(user.interests) ? user.interests : [],
            mentorVerificationStatus: user.mentorVerificationStatus || 'not_submitted',
            mentorVerificationRequestedAt: user.mentorVerificationRequestedAt || null,
            mentorVerifiedAt: user.mentorVerifiedAt || null,
            cvData: user.cvData || '',
            cvFileName: user.cvFileName || '',
            photo: user.photo || '',
            linkedin: user.linkedin || '',
            github: user.github || '',
            profileCompleted: !!user.profileCompleted,
            createdAt: user.createdAt || new Date().toISOString()
        }
    };
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncPushMentorStatus(mentorEmail, status) {
    if (!syncEnabledNow() || !mentorEmail || !status) return;
    var item = {
        id: 'mstatus:' + mentorEmail.toLowerCase() + ':' + status + ':' + Date.now(),
        kind: 'mentor-status',
        at: new Date().toISOString(),
        data: { mentorEmail: mentorEmail.toLowerCase(), status: status }
    };
    syncRemember(item.id);
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [item] }) }).catch(function () {});
}

function syncEnabledNow() {
    return typeof fetch === 'function' && window.location.protocol !== 'file:';
}

// ---- PUSH: replicate new local items to the server ----
function syncPushNewLocalItems() {
    if (!syncEnabledNow()) return;
    var items = [];

    try {
        var deletedMessageIds = syncDeletedMessageIds();
        JSON.parse(localStorage.getItem('mentorconnect_messages') || '[]').forEach(function (m) {
            if (!m || !m.id || deletedMessageIds.indexOf(m.id) > -1 || syncKnownIds[m.id]) return;
            items.push({
                id: 'msg:' + m.id, kind: 'message', at: m.createdAt,
                data: { fromEmail: syncUserEmail(m.senderId), toEmail: syncUserEmail(m.receiverId), content: m.content, mediaType: m.mediaType, mediaUrl: m.mediaUrl }
            });
            syncRemember(m.id);
        });
    } catch (e) { /* ignore */ }

    try {
        JSON.parse(localStorage.getItem('mentorconnect_connections') || '[]').forEach(function (c) {
            if (!c || !c.id || syncKnownIds[c.id]) return;
            items.push({
                id: 'conn:' + c.id, kind: 'connection', at: c.createdAt,
                data: { fromEmail: syncUserEmail(c.from), toEmail: syncUserEmail(c.to), status: c.status }
            });
            syncRemember(c.id);
        });
    } catch (e) { /* ignore */ }

    try {
        JSON.parse(localStorage.getItem('mentorconnect_ucnotes') || '[]').forEach(function (n) {
            if (!n || !n.id || syncKnownIds[n.id]) return;
            var toEmail = syncUserEmail(n.to); // n.to is a local user id — convert to email
            if (!toEmail) return;
            items.push({
                id: 'note:' + n.id, kind: 'notification', at: n.createdAt,
                data: { toEmails: JSON.stringify([toEmail]), type: n.type, title: n.title, body: n.body, from: n.from }
            });
            syncRemember(n.id);
        });
    } catch (e) { /* ignore */ }

    if (!items.length) return;
    fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items })
    }).catch(function () { /* offline — unpushed items retried next tick */ });
}

// Push a connection status change (accept/reject) made on this browser.
function syncPushConnectionStatus(fromId, toId, status) {
    if (!syncEnabledNow()) return;
    var item = {
        id: 'cstat:' + fromId + ':' + toId + ':' + status,
        kind: 'connection-status',
        at: new Date().toISOString(),
        data: { fromEmail: syncUserEmail(fromId), toEmail: syncUserEmail(toId), status: status }
    };
    if (syncKnownIds[item.id]) return;
    syncRemember(item.id);
    fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [item] })
    }).catch(function () { /* offline */ });
}

// ---- PULL: merge server items into local stores ----
function syncPullRemoteItems() {
    if (!syncEnabledNow()) return Promise.resolve();
    var cursor = Number(localStorage.getItem('mentorconnect_sync_cursor') || 0);
    if (!Number.isSafeInteger(cursor) || cursor < 0) cursor = 0;
    return fetch('/api/sync?cursor=' + cursor).then(function (res) { return res.ok ? res.json() : null; }).then(function (db) {
        if (!db || !Array.isArray(db.items)) return;
        var changedMsgs = false, changedConns = false, changedNotes = false;

        var msgs = JSON.parse(localStorage.getItem('mentorconnect_messages') || '[]');
        var conns = JSON.parse(localStorage.getItem('mentorconnect_connections') || '[]');
        var notes = JSON.parse(localStorage.getItem('mentorconnect_ucnotes') || '[]');

        var sortedItems = db.items.slice().sort(function (a, b) {
            var aProf = (a && a.kind === 'user-profile') ? 0 : 1;
            var bProf = (b && b.kind === 'user-profile') ? 0 : 1;
            return aProf - bProf;
        });

        sortedItems.forEach(function (item) {
            if (!item || syncKnownIds[item.id]) return;
            syncRemember(item.id);
            var d = item.data || {};

            if (item.kind === 'message') {
                if (syncDeletedMessageIds().indexOf(item.id.replace('msg:', '')) > -1) return;
                var senderId = syncUserId(d.fromEmail);
                var receiverId = syncUserId(d.toEmail);
                if (!senderId || !receiverId) return;
                if (msgs.some(function (m) { return m.id === item.id.replace('msg:', ''); })) return;
                msgs.push({
                    id: item.id.replace('msg:', ''),
                    senderId: senderId,
                    receiverId: receiverId,
                    content: d.content || '',
                    mediaType: d.mediaType || null,
                    mediaUrl: d.mediaUrl || null,
                    read: false,
                    createdAt: item.at
                });
                changedMsgs = true;
            } else if (item.kind === 'connection') {
                var connId = item.id.replace('conn:', '');
                if (conns.some(function (c) { return c.id === connId; })) return;
                conns.push({
                    id: connId,
                    from: syncUserId(d.fromEmail),
                    to: syncUserId(d.toEmail),
                    status: d.status || 'pending',
                    createdAt: item.at
                });
                changedConns = true;
            } else if (item.kind === 'connection-status') {
                // status change (accept/reject) made on another browser
                var fromId = syncUserId(d.fromEmail);
                var toId = syncUserId(d.toEmail);
                conns.forEach(function (c) {
                    if (c.from === fromId && c.to === toId && c.status !== d.status) {
                        c.status = d.status;
                        changedConns = true;
                    }
                });
            } else if (item.kind === 'notification') {
                var toEmails = [];
                try { toEmails = JSON.parse(d.toEmails || '[]'); } catch (e) { toEmails = []; }
                toEmails.forEach(function (email) {
                    var uid = syncUserId(email);
                    if (!uid) return;
                    var noteId = item.id.replace('note:', '') + ':' + uid;
                    if (notes.some(function (n) { return n.id === noteId; })) return;
                    notes.push({
                        id: noteId,
                        to: uid,
                        type: d.type || 'info',
                        title: d.title || 'Notification',
                        body: d.body || '',
                        from: d.from || 'System',
                        createdAt: item.at,
                        readBy: []
                    });
                    changedNotes = true;
                });
            } else if (item.kind === 'call-signal') {
                var callSignal = d.signal || {};
                if (syncUserId(d.toEmail) === (typeof currentUser !== 'undefined' && currentUser ? currentUser.id : null) && typeof handleCallSignal === 'function') {
                    callSignal.from = syncUserId(d.fromEmail);
                    callSignal.to = syncUserId(d.toEmail);
                    handleCallSignal(callSignal);
                }
            } else if (item.kind === 'availability') {
                var mId = syncUserId(d.mentorEmail);
                if (mId && d.schedule) {
                    var availMap = {};
                    try { availMap = JSON.parse(localStorage.getItem('mentorconnect_availability') || '{}'); } catch (e) { availMap = {}; }
                    availMap[mId] = d.schedule;
                    localStorage.setItem('mentorconnect_availability', JSON.stringify(availMap));
                    if (typeof renderBookingSlots === 'function' && document.getElementById('booking-screen') && document.getElementById('booking-screen').classList.contains('active')) {
                        renderBookingSlots();
                    }
                }
            } else if (item.kind === 'session') {
                var sId = syncUserId(d.studentEmail);
                var mtrId = syncUserId(d.mentorEmail);
                if (sId && mtrId) {
                    var sessList = [];
                    try { sessList = JSON.parse(localStorage.getItem('mentorconnect_sessions') || '[]'); } catch (e) { sessList = []; }
                    var existingIdx = sessList.findIndex(function (s) {
                        return s.id === d.id || (s.studentId === sId && s.mentorId === mtrId && s.date === d.date && s.time === d.time);
                    });
                    if (existingIdx === -1) {
                        sessList.push({
                            id: d.id,
                            studentId: sId,
                            mentorId: mtrId,
                            date: d.date,
                            time: d.time,
                            callType: d.callType || 'video',
                            topic: d.topic || 'Mentorship session',
                            status: d.status || 'pending',
                            reviewed: !!d.reviewed,
                            createdAt: d.createdAt || item.at
                        });
                    } else {
                        sessList[existingIdx].date = d.date;
                        sessList[existingIdx].time = d.time;
                        sessList[existingIdx].callType = d.callType || sessList[existingIdx].callType;
                        sessList[existingIdx].topic = d.topic || sessList[existingIdx].topic;
                        sessList[existingIdx].status = d.status || sessList[existingIdx].status;
                        sessList[existingIdx].reviewed = !!d.reviewed;
                    }
                    localStorage.setItem('mentorconnect_sessions', JSON.stringify(sessList));
                    if (typeof renderSessionsScreen === 'function' && document.getElementById('sessions-screen') && document.getElementById('sessions-screen').classList.contains('active')) {
                        renderSessionsScreen();
                    }
                    if (typeof updateMentorDashboard === 'function' && document.getElementById('mentor-dashboard') && document.getElementById('mentor-dashboard').classList.contains('active')) {
                        updateMentorDashboard();
                    }
                    if (typeof updateStudentDashboard === 'function' && document.getElementById('student-dashboard') && document.getElementById('student-dashboard').classList.contains('active')) {
                        updateStudentDashboard();
                    }
                }
            } else if (item.kind === 'mentor-status') {
                var targetEmail = String(d.mentorEmail || '').toLowerCase();
                if (targetEmail && typeof getUsers === 'function' && typeof saveUsers === 'function') {
                    var allUsers = getUsers();
                    var uIdx = allUsers.findIndex(function (u) { return (u.email || '').toLowerCase() === targetEmail; });
                    if (uIdx !== -1 && allUsers[uIdx].mentorVerificationStatus !== d.status) {
                        allUsers[uIdx].mentorVerificationStatus = d.status;
                        if (d.status === 'approved') {
                            allUsers[uIdx].mentorVerifiedAt = item.at;
                            allUsers[uIdx].emailVerified = true;
                        }
                        saveUsers(allUsers);
                        if (typeof renderDiscoveryPage === 'function' && document.getElementById('discover-screen') && document.getElementById('discover-screen').classList.contains('active')) {
                            renderDiscoveryPage();
                        }
                        if (typeof updateRecommendedMentors === 'function' && document.getElementById('student-dashboard') && document.getElementById('student-dashboard').classList.contains('active')) {
                            updateRecommendedMentors();
                        }
                        if (typeof currentUser !== 'undefined' && currentUser && (currentUser.email || '').toLowerCase() === targetEmail) {
                            currentUser.mentorVerificationStatus = d.status;
                            if (typeof renderMentorVerificationScreen === 'function') {
                                renderMentorVerificationScreen();
                            }
                        }
                    }
                }
            } else if (item.kind === 'user-profile') {
                var pEmail = String(d.email || '').toLowerCase();
                if (pEmail && typeof getUsers === 'function' && typeof saveUsers === 'function') {
                    var pUsers = getUsers();
                    var pIdx = pUsers.findIndex(function (u) { return (u.email || '').toLowerCase() === pEmail; });
                    if (pIdx === -1) {
                        pUsers.push({
                            id: d.id || 'sync-' + Date.now(),
                            firstName: d.firstName || 'New',
                            lastName: d.lastName || 'Member',
                            email: pEmail,
                            password: '',
                            role: d.role || 'student',
                            position: d.position || '',
                            company: d.company || '',
                            experience: d.experience || '',
                            university: d.university || '',
                            major: d.major || '',
                            year: d.year || '',
                            bio: d.bio || '',
                            skills: d.skills || [],
                            interests: d.interests || [],
                            mentorVerificationStatus: d.mentorVerificationStatus || 'not_submitted',
                            mentorVerificationRequestedAt: d.mentorVerificationRequestedAt || null,
                            mentorVerifiedAt: d.mentorVerifiedAt || null,
                            cvData: d.cvData || '',
                            cvFileName: d.cvFileName || '',
                            photo: d.photo || '',
                            linkedin: d.linkedin || '',
                            github: d.github || '',
                            profileCompleted: !!d.profileCompleted,
                            createdAt: d.createdAt || item.at,
                            isNewRegistration: true
                        });
                    } else {
                        pUsers[pIdx].role = d.role || pUsers[pIdx].role;
                        if (d.firstName) pUsers[pIdx].firstName = d.firstName;
                        if (d.lastName) pUsers[pIdx].lastName = d.lastName;
                        if (d.position) pUsers[pIdx].position = d.position;
                        if (d.company) pUsers[pIdx].company = d.company;
                        if (d.experience) pUsers[pIdx].experience = d.experience;
                        if (d.university) pUsers[pIdx].university = d.university;
                        if (d.major) pUsers[pIdx].major = d.major;
                        if (d.year) pUsers[pIdx].year = d.year;
                        if (d.bio) pUsers[pIdx].bio = d.bio;
                        if (d.skills && d.skills.length) pUsers[pIdx].skills = d.skills;
                        if (d.interests && d.interests.length) pUsers[pIdx].interests = d.interests;
                        if (d.mentorVerificationStatus) pUsers[pIdx].mentorVerificationStatus = d.mentorVerificationStatus;
                        if (d.mentorVerificationRequestedAt) pUsers[pIdx].mentorVerificationRequestedAt = d.mentorVerificationRequestedAt;
                        if (d.mentorVerifiedAt) pUsers[pIdx].mentorVerifiedAt = d.mentorVerifiedAt;
                        if (d.cvData) pUsers[pIdx].cvData = d.cvData;
                        if (d.cvFileName) pUsers[pIdx].cvFileName = d.cvFileName;
                        if (d.photo) pUsers[pIdx].photo = d.photo;
                        if (d.linkedin) pUsers[pIdx].linkedin = d.linkedin;
                        if (d.github) pUsers[pIdx].github = d.github;
                        if (d.profileCompleted) pUsers[pIdx].profileCompleted = true;
                    }
                    saveUsers(pUsers);
                    if (typeof renderDiscoveryPage === 'function' && document.getElementById('discover-screen') && document.getElementById('discover-screen').classList.contains('active')) {
                        renderDiscoveryPage();
                    }
                    if (typeof updateRecommendedMentors === 'function' && document.getElementById('student-dashboard') && document.getElementById('student-dashboard').classList.contains('active')) {
                        updateRecommendedMentors();
                    }
                    if (typeof renderAdminDashboard === 'function' && document.getElementById('admin-dashboard') && document.getElementById('admin-dashboard').classList.contains('active')) {
                        renderAdminDashboard();
                    }
                }
            } else if (item.kind === 'presence') {
                var presEmail = String(d.email || '').toLowerCase();
                if (presEmail) {
                    var prevTs = onlinePresenceMap[presEmail];
                    var nextTs = d.at || item.at;
                    if (!prevTs || String(nextTs) > String(prevTs)) {
                        onlinePresenceMap[presEmail] = nextTs;
                    }
                    if (typeof currentChatPartnerId !== 'undefined' && currentChatPartnerId && typeof userById === 'function') {
                        var activePartner = userById(currentChatPartnerId);
                        if (activePartner && (activePartner.email || '').toLowerCase() === presEmail) {
                            var onlineNow = isUserOnline(presEmail);
                            var stText = onlineNow ? 'Online' : 'Offline';
                            var s1 = document.getElementById('chat-partner-status');
                            var s2 = document.getElementById('chat-profile-status');
                            if (s1) { s1.textContent = stText; s1.classList.toggle('online', onlineNow); }
                            if (s2) { s2.textContent = stText; s2.classList.toggle('online', onlineNow); }
                        }
                    }
                }
            }
        });

        if (changedMsgs) {
            msgs.sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
            localStorage.setItem('mentorconnect_messages', JSON.stringify(msgs));
        }
        if (changedConns) localStorage.setItem('mentorconnect_connections', JSON.stringify(conns));
        if (changedNotes) {
            localStorage.setItem('mentorconnect_ucnotes', JSON.stringify(notes));
            localStorage.setItem('mentorconnect_ucnotes_tab', String(Date.now()));
        }
        if (changedMsgs || changedConns || changedNotes) syncNotifyRenders(changedMsgs, changedConns, changedNotes);
        if (Number.isSafeInteger(db.cursor) && db.cursor >= cursor) {
            localStorage.setItem('mentorconnect_sync_cursor', String(db.cursor));
        }
    }).catch(function () { /* offline */ });
}

function syncNotifyRenders(msgsChanged, connsChanged, notesChanged) {
    try {
        var active = document.querySelector('.screen.active');
        var activeId = active ? active.id : '';
        if (msgsChanged && activeId === 'private-chat-screen' && typeof renderChatMessages === 'function') renderChatMessages();
        if (connsChanged && typeof renderIncomingRequests === 'function') renderIncomingRequests();
        if (typeof ucRefreshBell === 'function') ucRefreshBell();
    } catch (e) { /* ignore */ }
}

function syncTick() {
    if (syncBusy) return;
    syncBusy = true;
    syncPullRemoteItems()
        .then(function () { syncPushNewLocalItems(); })
        .then(function () { syncPushPresence(); })
        .then(function () { syncBusy = false; })
        .catch(function () { syncBusy = false; });
}

// Seed known ids from what already exists locally so old items are not re-pushed.
(function syncInit() {
    try {
        ['mentorconnect_messages', 'mentorconnect_connections', 'mentorconnect_ucnotes'].forEach(function (key) {
            JSON.parse(localStorage.getItem(key) || '[]').forEach(function (x) { if (x && x.id) syncRemember(x.id); });
        });
    } catch (e) { /* ignore */ }
    setInterval(syncTick, 1000);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncTick);
    } else {
        syncTick();
    }
})();