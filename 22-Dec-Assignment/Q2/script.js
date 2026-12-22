var nextTaskId = 0;

function addTask() {
    var taskInput = document.getElementById('task-input');
    var taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('Please enter a task.');
        return;
    }

    var taskItem = document.createElement('li');
    taskItem.className = 'task-item';

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'new-task-' + nextTaskId;
    checkbox.className = 'task-checkbox';
    checkbox.setAttribute('onchange', 'updateTask(this)');

    var label = document.createElement('label');
    label.className = 'task-label';
    label.htmlFor = checkbox.id;
    label.textContent = taskText;

    var deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-delete';
    deleteButton.setAttribute('aria-label', 'Delete ' + taskText + ' task');
    deleteButton.setAttribute('onclick', 'deleteTask(this)');

    var deleteIcon = document.createElement('i');
    deleteIcon.className = 'bi bi-trash3';
    deleteIcon.setAttribute('aria-hidden', 'true');
    deleteButton.appendChild(deleteIcon);

    taskItem.appendChild(checkbox);
    taskItem.appendChild(label);
    taskItem.appendChild(deleteButton);

    document.getElementById('task-list').appendChild(taskItem);

    taskInput.value = '';
    nextTaskId++;
    updateCounts();
}

function updateTask(checkbox) {
    var taskItem = checkbox.parentElement;

    if (checkbox.checked) {
        taskItem.className = 'task-item completed';
    } else {
        taskItem.className = 'task-item';
    }

    updateCounts();
}

function deleteTask(button) {
    var taskItem = button.parentElement;
    taskItem.parentElement.removeChild(taskItem);
    updateCounts();
}

function updateCounts() {
    var taskList = document.getElementById('task-list');
    var tasks = taskList.getElementsByClassName('task-item');
    var checkboxes = taskList.getElementsByClassName('task-checkbox');
    var completed = 0;

    for (var i = 0; i < checkboxes.length; i++) {
        if (checkboxes[i].checked) {
            completed++;
        }
    }

    document.getElementById('total-count').textContent = tasks.length;
    document.getElementById('completed-count').textContent = completed;
}

updateCounts();
