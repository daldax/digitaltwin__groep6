# digitaltwin__groep6

## Folder structure
- `backend/` — Everything running in the backend. Spring Boot, MariaDB, Ollama. 
- `frontend/` — Frontend web application build with Vite. Vite and nginx configuration.
- `documents/` — Project documentation
- `compose-dev.yaml` — Docker Compose configuration for the development environment.
- `compose.yaml` — Docker Compose configuration for the production environment.

---

## Services
Here is list of all services and how to access them on the host-machine while developing. 

**Vite dev server**
 <br> Adress: [localhost:5173](http://localhost:5173)
 <br> How to access: Web-browser

**Spring Boot**
<br> Adress: [localhost:8080](http://localhost:8080)
<br> How to access: Inside JavaScript code: through the proxy set in the `vite.config.js` file. This means you can access it directly inside JavaScript code by using: `/api/[url mapped inside Spring Boot]`. <br>When you want to test end-points you could use something like [postman](https://www.postman.com/product/api-client/). Then you would just use the given address above.

**MariaDB**
<br> Adress: [localhost:3306](http://localhost:3306)
<br> How to access: A database management tool like MySQL workbench. The username and password are in [.env.dev](.env.dev).

**Ollama** 
<br>TODO 

---

## Setting up the development environment


### Docker
The docker environment for development of the application is configured in:  [compose-dev.yaml](compose-dev.yaml).

Run the following command in the root folder of this project to setup/start the containers:
```Bash
docker compose -f compose-dev.yaml --env-file .env.dev up -d
```
**You dont need to run this command everytime you want to start the containers when using Docker Desktop**. 

This command will build the docker images and start the containers. If all goes well, the compose stack and containers will be shown in the **Docker Desktop** app. If you prefer to use and start containers in Docker Desktop, this is now possible. 

### Spring Boot
As you might have noticed, the Spring Boot container is not included in the [compose-dev.yaml](compose-dev.yaml) file. My proposal is to use your own IDE to run Spring Boot. This way you can use development features like break-points. This does involve some setting up.  As we all probably use Intelij, i will show you how to set that up and how to start the Spring Boot server.

Guide: [Setup spring boot](documents/setup_spring_boot/setup_spring_boot.md)

After setting it up you wont need to do it again.

---

## Production environment
**THIS IS A WORK IN PROGRESS AND NOT FINNISHED YET!!!!!!!**

The docker environment for production of the application is configured in:  [compose.yaml](./compose.yaml). Note that this compose file DOES include the Spring Boot contianer.

### .env file
TODO 

### Docker
After creating your **.env file**, run the following command in the root folder of this project to setup/start the containers:

```Bash
docker compose up -d
```