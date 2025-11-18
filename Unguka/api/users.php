<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$dataFile = '../data/users.json';

function getUsers() {
    global $dataFile;
    if (!file_exists($dataFile)) {
        file_put_contents($dataFile, '[]');
    }
    return json_decode(file_get_contents($dataFile), true);
}

function saveUsers($users) {
    global $dataFile;
    file_put_contents($dataFile, json_encode($users, JSON_PRETTY_PRINT));
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        echo json_encode(getUsers());
        break;
        
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        $users = getUsers();
        $users[] = $input;
        saveUsers($users);
        echo json_encode(['success' => true]);
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $users = getUsers();
        for ($i = 0; $i < count($users); $i++) {
            if ($users[$i]['id'] === $input['id']) {
                $users[$i] = $input;
                break;
            }
        }
        saveUsers($users);
        echo json_encode(['success' => true]);
        break;
}
?>