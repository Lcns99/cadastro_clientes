const db = require("./db");
const readline = require('readline/promises');
const { stdin: input, stdout: output } = require('node:process');

const rl = readline.createInterface({ input, output });

async function listCustomers() {
    console.clear();
    console.log("Clientes cadastrados:");
    console.log("ID | Nome | CPF | Endereço");

    const customers = db.getCustomers();
    for (let i = 0; i < customers.length; i++) {
        const customer = customers[i];
        console.log(`${customer.id} | ${customer.name} | ${customer.cpf} | ${customer.address}`);
    }

    await rl.question("Pressione Enter para continuar...");
    printMenu();
}

function validateId(id) {
    return id > 0;
}

function validateName(name) {
    if (!name) return false;
    if (name.trim().indexOf(" ") === -1) return false;
    return true;
}

function validateAddress(address) {
    if (!address) return false;
    if (address.length < 10) return false;
    return true;
}

function validateNameUpdate(name) {
    if (!name) return true;
    if (name.trim().indexOf(" ") === -1) return false;
    return true;
}

function validateAddressUpdate(address) {
    if (!address) return true;
    if (address.length < 10) return false;
    return true;
}

async function getAnswer(question, errorMessage, validationFunction) {
    let answer = "";
    do {
        answer = await rl.question(question);
        if (!validationFunction(answer)) console.log(errorMessage);
    }
    while (!validationFunction(answer));

    return answer;
}

async function startRegistration() {
    console.clear();

    const name = await getAnswer("Qual o nome do cliente? ", "Nome inválido, tente novamente.", validateName);
    const address = await getAnswer("Qual o endereço do cliente? ", "Endereço inválido, tente novamente.", validateAddress);
    const cpf = await getAnswer("Qual o CPF do cliente? ", "CPF inválido, tente novamente.", () => { return true });

    const id = db.addCustomer(name, address, cpf);

    console.log(`Cliente cadastrado com sucesso com id ${id}!`);
    await rl.question("Pressione Enter para continuar...");
    printMenu();
}

function validateConfirmation(choice) {
    choice = choice.toUpperCase();
    return choice === "S" || choice === "N";
}


async function startDelete() {
    console.clear();

    const id = await getAnswer("Qual o ID do cliente? ", "ID inválido, tente novamente.", validateId);

    const customer = db.getCustomer(id);

    const choice = await getAnswer(`Tem certeza que deseja excluir o cliente ${customer.name}? (S/N)`, "Opção inválida, tente novamente.", validateConfirmation);

    if (choice.toUpperCase() === "S") {
        const result = db.deleteCustomer(id);

        if (result)
            console.log(`Cliente excluído com sucesso!`);
        else
            console.log("Cliente não encontrado!");
    }

    await rl.question("Pressione Enter para continuar...");
    printMenu();
}

async function startUpdate() {
    console.clear();

    const id = await getAnswer("Qual o ID do cliente? ", "ID inválido, tente novamente.", validateId);
    const name = await getAnswer("Qual o novo nome do cliente? Deixe em branco para manter o mesmo. ", "Nome inválido, tente novamente.", validateNameUpdate);
    const address = await getAnswer("Qual o novo endereço do cliente? Deixe em branco para manter o mesmo. ", "Endereço inválido, tente novamente.", validateAddressUpdate);
    const cpf = await getAnswer("Qual o CPF do cliente? Deixe em branco para manter o mesmo. ", "CPF inválido, tente novamente.", () => { return true });

    const result = db.updateCustomer(id, { name, address, cpf });

    if (result)
        console.log(`Cliente atualizado com sucesso!`);
    else
        console.log("Cliente não encontrado!");

    await rl.question("Pressione Enter para continuar...");
    printMenu();
}

async function printMenu() {
    console.clear();
    console.log("Menu:");
    console.log("1 - Ver Clientes");
    console.log("2 - Cadastrar Cliente");
    console.log("3 - Editar Cliente");
    console.log("4 - Excluir Cliente");
    console.log("5 - Encerrar");

    const answer = await rl.question('Qual opção você deseja? ');

    switch (answer) {
        case "1": listCustomers(); break;
        case "2": startRegistration(); break;
        case "3": startUpdate(); break;
        case "4": startDelete(); break;
        case "5": {
            console.clear();
            process.exit(0);
        }
        default: console.log("Opção inválida, tente novamente.");
    }

    await rl.question("Pressione Enter para continuar...");
    printMenu();
}

printMenu();
db.getCustomers();
