let count = 0;

function updateCount() {

    const changeColor =  document.getElementById('counter-display');

    changeColor.innerHTML = count

    changeColor.classList.remove('positive', 'negative', 'zero');

    if(count == 0) {
        changeColor.classList.add('zero')
    }
    else if(count > 0) {
        changeColor.classList.add('positive')
    }
    else {
        changeColor.classList.add('negative')
    }
}

function increaseCount() {
    count++;
    updateCount();
}

function decreaseCount() {
    count--;
    updateCount();
}

function resetCount() {
    count = 0;
    updateCount();
}