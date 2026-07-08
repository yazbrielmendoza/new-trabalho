// Caracteres disponíveis
const chars = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

let passwordHistory = JSON.parse(localStorage.getItem('passwordHistory')) || [];

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    generatePassword();
    loadHistory();
});

// Gerar Senha
function generatePassword() {
    const length = parseInt(document.getElementById('length').value);
    let charSet = '';

    if (document.getElementById('uppercase').checked) charSet += chars.uppercase;
    if (document.getElementById('lowercase').checked) charSet += chars.lowercase;
    if (document.getElementById('numbers').checked) charSet += chars.numbers;
    if (document.getElementById('symbols').checked) charSet += chars.symbols;

    if (charSet === '') {
        showNotification('Selecione pelo menos um tipo de caractere!', 'error');
        return;
    }

    let password = '';
    for (let i = 0; i < length; i++) {
        password += charSet.charAt(Math.floor(Math.random() * charSet.length));
    }

    document.getElementById('passwordInput').value = password;
    updateStrength(password);
    updateLengthDisplay();
}

// Regenerar Senha (mantém as mesmas configurações)
function regeneratePassword() {
    generatePassword();
}

// Copiar Senha
function copyPassword() {
    const password = document.getElementById('passwordInput').value;
    
    if (!password) {
        showNotification('Nenhuma senha para copiar!', 'error');
        return;
    }

    navigator.clipboard.writeText(password).then(() => {
        showNotification('✓ Senha copiada!', 'success');
        addToHistory(password);
    }).catch(err => {
        showNotification('Erro ao copiar!', 'error');
    });
}

// Aumentar Comprimento
function increaseLength() {
    const lengthInput = document.getElementById('length');
    const currentLength = parseInt(lengthInput.value);
    
    if (currentLength < 64) {
        lengthInput.value = currentLength + 1;
        updateLengthDisplay();
        generatePassword();
    }
}

// Diminuir Comprimento
function decreaseLength() {
    const lengthInput = document.getElementById('length');
    const currentLength = parseInt(lengthInput.value);
    
    if (currentLength > 4) {
        lengthInput.value = currentLength - 1;
        updateLengthDisplay();
        generatePassword();
    }
}

// Atualizar Exibição do Comprimento
function updateLengthDisplay() {
    const length = document.getElementById('length').value;
    document.getElementById('lengthDisplay').textContent = `${length} caracteres`;
}

// Calcular Força da Senha
function updateStrength(password) {
    let strength = 0;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    // Critérios de força
    if (password.length >= 8) strength += 20;
    if (password.length >= 12) strength += 10;
    if (password.length >= 16) strength += 10;
    if (/[a-z]/.test(password)) strength += 15;
    if (/[A-Z]/.test(password)) strength += 15;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[^A-Za-z0-9]/.test(password)) strength += 15;

    // Limitar a 100%
    strength = Math.min(strength, 100);

    // Atualizar barra
    strengthFill.style.width = strength + '%';

    // Definir texto e cor
    let text = '—';
    let color = 'rgba(0, 255, 136, 0.7)';

    if (strength < 40) {
        text = 'Fraca';
        color = '#ff4444';
    } else if (strength < 70) {
        text = 'Média';
        color = '#ffaa00';
    } else if (strength < 90) {
        text = 'Forte';
        color = '#00ff88';
    } else {
        text = 'Muito Forte';
        color = '#00ccff';
    }

    strengthText.textContent = text;
    strengthText.style.color = color;
    strengthFill.style.boxShadow = `0 0 10px ${color}`;
}

// Adicionar ao Histórico
function addToHistory(password) {
    const existingIndex = passwordHistory.indexOf(password);
    if (existingIndex !== -1) {
        passwordHistory.splice(existingIndex, 1);
    }
    passwordHistory.unshift(password);
    passwordHistory = passwordHistory.slice(0, 10); // Manter últimas 10
    localStorage.setItem('passwordHistory', JSON.stringify(passwordHistory));
    loadHistory();
}

// Carregar Histórico
function loadHistory() {
    const historyList = document.getElementById('historyList');
    
    if (passwordHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">Nenhuma senha gerada ainda...</p>';
        return;
    }

    historyList.innerHTML = passwordHistory.map((password, index) => `
        <div class="history-item" onclick="copyFromHistory('${password}')">
            <span>${password}</span>
            <span style="opacity: 0.6; font-size: 0.8em;">Clique para copiar</span>
        </div>
    `).join('');
}

// Copiar do Histórico
function copyFromHistory(password) {
    document.getElementById('passwordInput').value = password;
    updateStrength(password);
    navigator.clipboard.writeText(password).then(() => {
        showNotification('✓ Copiado do histórico!', 'success');
    });
}

// Limpar Histórico
function clearHistory() {
    if (confirm('Tem certeza que deseja limpar todo o histórico?')) {
        passwordHistory = [];
        localStorage.removeItem('passwordHistory');
        loadHistory();
        showNotification('📜 Histórico limpo!', 'success');
    }
}

// Mostrar Notificação
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2500);
}