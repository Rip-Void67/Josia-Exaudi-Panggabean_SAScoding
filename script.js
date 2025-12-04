// Data Structure for File System (Simulated Database)
const fileSystem = [
    { id: 1, parentId: null, name: 'Documents', type: 'folder', shared: false },
    { id: 2, parentId: null, name: 'Images', type: 'folder', shared: false },
    { id: 3, parentId: null, name: 'Work Project', type: 'folder', shared: true }, // Shared Folder
    { id: 4, parentId: null, name: 'Music', type: 'folder', shared: false },
    { id: 5, parentId: 1, name: 'Proposal.docx', type: 'doc', size: '2.4 MB' },
    { id: 6, parentId: 1, name: 'Budget.xlsx', type: 'xls', size: '1.1 MB' },
    { id: 7, parentId: 2, name: 'Holiday.png', type: 'img', size: '3.5 MB' },
    { id: 8, parentId: 3, name: 'Presentation.pptx', type: 'ppt', size: '5.2 MB' },
    { id: 9, parentId: 4, name: 'Song.mp3', type: 'mp3', size: '4.5 MB' },
    { id: 10, parentId: 3, name: 'Installer_App.exe', type: 'exe', size: '120 MB' }, // Installer File
    { id: 11, parentId: null, name: 'Video.mp4', type: 'mp4', size: '25 MB'}
];

// App State
let currentFolderId = null; // null means Root (Home)
let historyStack = [];

// DOM Elements
const fileGrid = document.getElementById('fileGrid');
const breadcrumbs = document.getElementById('breadcrumbs');
const btnBack = document.getElementById('btn-back');
const folderTitle = document.getElementById('current-folder-title');
const searchInput = document.getElementById('searchInput');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    renderFiles(currentFolderId);
});

// --- Core Logic: Render Files ---
function renderFiles(folderId, filter = "") {
    fileGrid.innerHTML = ''; // Clear grid

    // Filter files based on current folder
    const files = fileSystem.filter(file => {
        // If searching, ignore parentId (search globally)
        if (filter) return file.name.toLowerCase().includes(filter.toLowerCase());
        // Normal rendering
        return file.parentId === folderId;
    });

    if (files.length === 0) {
        fileGrid.innerHTML = '<p style="color:var(--text-secondary); width:100%;">This folder is empty</p>';
        return;
    }

    files.forEach(file => {
        const card = document.createElement('div');
        card.className = 'file-card';
        card.onclick = () => selectFile(card);
        card.ondblclick = () => handleFileAction(file);

        // Determine Icon based on Type
        let iconClass = 'fa-file';
        let colorClass = 'doc';
        
        switch(file.type) {
            case 'folder': iconClass = 'fa-folder'; colorClass = 'folder'; break;
            case 'doc': iconClass = 'fa-file-word'; colorClass = 'doc'; break;
            case 'xls': iconClass = 'fa-file-excel'; colorClass = 'xls'; break;
            case 'ppt': iconClass = 'fa-file-powerpoint'; colorClass = 'ppt'; break;
            case 'img': iconClass = 'fa-image'; colorClass = 'img'; break;
            case 'mp3': iconClass = 'fa-music'; colorClass = 'mp3'; break;
            case 'mp4': iconClass = 'fa-video'; colorClass = 'ppt'; break;
            case 'exe': iconClass = 'fa-brands fa-windows'; colorClass = 'exe'; break;
        }

        // HTML for each file card
        card.innerHTML = `
            ${file.shared ? '<i class="fa-solid fa-user-group shared-badge" title="Shared Folder"></i>' : ''}
            <div class="file-icon ${colorClass}">
                <i class="${file.type === 'exe' ? '' : 'fa-solid'} ${iconClass}"></i>
            </div>
            <div class="file-name" title="${file.name}">${file.name}</div>
            <div class="file-size">${file.type === 'folder' ? countItems(file.id) + ' items' : file.size || '-'}</div>
        `;

        fileGrid.appendChild(card);
    });

    updateBreadcrumbs(folderId);
}

// --- Helper: Count items in a folder ---
function countItems(folderId) {
    return fileSystem.filter(f => f.parentId === folderId).length;
}

// --- Navigation & Actions ---
function handleFileAction(file) {
    if (file.type === 'folder') {
        historyStack.push(currentFolderId); // Save history
        currentFolderId = file.id;
        renderFiles(currentFolderId);
    } else {
        showToast(`Opening file: ${file.name}`);
    }
}

btnBack.addEventListener('click', () => {
    if (historyStack.length > 0) {
        currentFolderId = historyStack.pop();
        renderFiles(currentFolderId);
    }
});

function selectFile(card) {
    // Remove previous selection
    document.querySelectorAll('.file-card').forEach(c => c.classList.remove('selected'));
    // Add new selection
    card.classList.add('selected');
}

function updateBreadcrumbs(folderId) {
    let path = 'Home';
    if (folderId) {
        const folder = fileSystem.find(f => f.id === folderId);
        path += ` > ${folder.name}`;
        folderTitle.innerText = folder.name;
    } else {
        folderTitle.innerText = 'Home / Quick Access';
    }
    breadcrumbs.innerText = path;
}

// --- Search Feature ---
searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    if(val.length > 0) {
        folderTitle.innerText = `Search Results: "${val}"`;
        renderFiles(null, val);
    } else {
        renderFiles(currentFolderId);
    }
});

// --- Upload Feature (Simulated) ---
function triggerUpload() {
    showToast("Opening upload dialog...");
    setTimeout(() => {
        // Simulating adding a file
        const newFile = {
            id: Date.now(),
            parentId: currentFolderId,
            name: `New_Upload_${Math.floor(Math.random()*100)}.png`,
            type: 'img',
            size: '2.0 MB'
        };
        fileSystem.push(newFile);
        renderFiles(currentFolderId);
        showToast("File uploaded successfully!");
    }, 1000);
}

// --- New Folder Feature ---
function createNewFolder() {
    const name = prompt("Enter folder name:", "New Folder");
    if (name) {
        const newFolder = {
            id: Date.now(),
            parentId: currentFolderId,
            name: name,
            type: 'folder',
            shared: false
        };
        fileSystem.push(newFolder);
        renderFiles(currentFolderId);
        showToast("Folder created successfully!");
    }
}

// --- Transfer Device Modal ---
function showTransferModal() {
    const modal = document.getElementById('transferModal');
    modal.style.display = "flex";
}

function closeModal() {
    document.getElementById('transferModal').style.display = "none";
}

// Close modal if clicking outside content
window.onclick = function(event) {
    const modal = document.getElementById('transferModal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// --- Sidebar Menu (Load Locations) ---
function loadLocation(loc) {
    if (loc === 'home') {
        currentFolderId = null;
        historyStack = [];
        renderFiles(null);
    } else if (loc === 'shared') {
        folderTitle.innerText = "Shared Folders";
        fileGrid.innerHTML = '';
        // Filter strictly shared folders (simplified for demo)
        const sharedFiles = fileSystem.filter(f => f.shared);
        sharedFiles.forEach(file => {
             // Logic to render shared folders would go here
             // We can reuse render logic, but just simplified for this view
        });
        showToast("Entering Collaboration mode");
    }
}

// --- Toast Notification ---
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.className = "toast show";
    setTimeout(function(){ toast.className = toast.className.replace("show", ""); }, 3000);
}