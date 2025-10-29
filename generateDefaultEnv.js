const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Obtener parámetros de entrada (usuario y contraseña)
const user = process.argv[2];
const pass = process.argv[3];

const projectName = process.env.MANIFEST_PROJECT_NAME;

// Validar si los parámetros fueron proporcionados
if (!user || !pass) {
  console.log("Por favor proporciona el usuario, la contraseña");
  process.exit(1);
}

// Función para ejecutar comandos CF
function runCFCommand(command) {
  try {
    const output = execSync(command, { encoding: "utf-8" });
    return output;
  } catch (error) {
    console.error(`Error ejecutando el comando: ${command}`);
    console.error(error.message);
    process.exit(1);
  }
}

// Paso 1: Realizar el login en Cloud Foundry
console.log("Iniciando sesión en Cloud Foundry...");
const loginCommand = `cf login -u ${user} -p ${pass} -a https://api.cf.us10-001.hana.ondemand.com -o dbf449c5trial -s dev`;
runCFCommand(loginCommand);
console.log("Login exitoso");

// Paso 2: Obtener las variables de entorno de la aplicación usando cf env
console.log(
  `Obteniendo variables de entorno para el proyecto: ${projectName}...`
);
const envCommand = `cf env ${projectName}`;
const envOutput = runCFCommand(envCommand);
console.log("envOutput", envOutput);

// Parsear el resultado de cf env para extraer las variables
const envVars = parseEnvOutput(envOutput);

// Paso 3: Crear la estructura de default-env.json
const defaultEnv = {
  VCAP_SERVICES: envVars.VCAP_SERVICES || {},
  destinations: envVars.destinations || {},
};

// Ruta al archivo default-env.json
const filePath = path.join(__dirname, "default-env.json");

// Paso 4: Verificar si el archivo existe y reemplazarlo
if (fs.existsSync(filePath)) {
  console.log(
    "El archivo default-env.json ya existe. Reemplazando su contenido..."
  );
} else {
  console.log("El archivo default-env.json no existe. Creando uno nuevo...");
}

// Crear o reemplazar el archivo default-env.json
fs.writeFileSync(filePath, JSON.stringify(defaultEnv, null, 2), "utf8");
console.log(
  `El archivo default-env.json se ha creado/reemplazado con éxito en ${filePath}`
);

// Función para parsear la salida de cf env
function parseEnvOutput(output) {
  const envVars = {
    VCAP_SERVICES: {},
    USER_PROVIDED_ENV_VARS: {},
  };
  let aOutput = output.split("\n\n");
  // Buscar las variables de servicios VCAP
  let vcapServicesMatch = aOutput.filter(
    (elem) => elem.indexOf("VCAP_SERVICES") != -1
  );
  if (vcapServicesMatch) {
    vcapServicesMatch = vcapServicesMatch[0].split("System-Provided:");
    let sEnv = `{${vcapServicesMatch[1]}}`;
    sEnv = sEnv.replace("VCAP_SERVICES", '"VCAP_SERVICES"');
    envVars.VCAP_SERVICES = JSON.parse(sEnv).VCAP_SERVICES;
  }

  // Buscar las User-Provided Variables
  let userProvidedMatch = aOutput.filter(
    (elm) => elm.indexOf("User-Provided") != -1
  );
  if (userProvidedMatch) {
    let variablesData = userProvidedMatch[0].trim().split("\n");
    //solo añadimos destination
    let indexInicioDest = variablesData.findIndex(
      (item) => item === "destinations: ["
    );

    const indexFinDest = variablesData.indexOf("]", indexInicioDest);
    const destinationArray = variablesData.slice(
      indexInicioDest,
      indexFinDest + 1
    );
    let sDestination = destinationArray
      .join("")
      .replace("destinations", '"destinations"');
    let jsonDestination = JSON.parse(`{${sDestination}}`);
    envVars.destinations = jsonDestination.destinations;
    console.log("jsonDestination", jsonDestination);
  }

  return envVars;
}

function parseTextToJsonDynamically(inputText) {
  // Separar el texto por líneas y eliminar líneas vacías
  const lines = inputText
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  let jsonObject = {
    "User-Provided": {},
    destinations: [],
  };

  let currentDestination = null;
  let isDestinationsBlock = false;

  // Procesar cada línea
  lines.forEach((line) => {
    if (line.startsWith("DD_")) {
      // Claves que inician con 'DD_' se añaden al objeto 'User-Provided'
      const [key, value] = line.split(":").map((item) => item.trim());
      jsonObject["User-Provided"][key] =
        value === "true" || value === "false" ? value === "true" : value;
    } else if (line.includes("destinations")) {
      // Cuando encontramos 'destinations', comenzamos a procesar sus objetos
      isDestinationsBlock = true;
    } else if (isDestinationsBlock) {
      // Procesar el bloque de destinos
      if (line.includes("{")) {
        // Inicia un nuevo objeto dentro de destinations
        currentDestination = {};
      } else if (line.includes("}")) {
        // Termina un objeto dentro de destinations
        jsonObject.destinations.push(currentDestination);
        currentDestination = null;
      } else if (currentDestination) {
        // Si estamos dentro de un bloque de destino, procesamos las claves
        const [key, value] = line.split(":").map((item) => item.trim());
        currentDestination[key] =
          value === "true" || value === "false" ? value === "true" : value;
      }
    }
  });

  return jsonObject;
}
