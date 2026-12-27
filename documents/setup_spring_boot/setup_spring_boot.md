# Setup spring-boot for Intelij
After following this guide and creating your configuration, it should automatically save it inside the .idea folder. This means you dont have to do this everytime you want to start spring-boot.

### Adding Maven project
1. Navigate to the `backend` folder and right click on `pom.xml`
![1.png](images/1.png)

2. Click on `+ Add as Maven project`. The IDE will load the spring-boot project. This can take some time. 
![2.png](images/2.png)

3. Now the spring-boot configuration should be added (under striped in red). It is called `DigitaltwinTest2Application`. We still need to add enviorment variables. Click the `Run / Debug Configurations` (under striped in red).
![3.png](images/3.png)

4. Click `Edit Configurations...`
![13.png](images/13.png)
<br>

### Enviroment variables
Now we are going to set the environment variables that will be used inside spring-boot. This will for example tell spring-boot how to access the database. This is normally configured through docker.

5. Make sure you are editing the spring-boot configuration that has just been added.
![4.png](images/4.png)

6. Click `Modify options`.
![5.png](images/5.png)

7. Click `Environment variables`.
![6.png](images/6.png)

8. Now the Environment variables field has appeard. Click the folder icon inside that field (`Browse for .env files and scripts`).
![7.png](images/7.png)

9. Navigate to and select the [.env.dev](/.env.dev) file. Click `OK`.
![8.png](images/8.png)

10. The configuration is done! Now click `OK`.
![9.png](images/9.png)

### Start server
11. Now you can click the green play button. Make sure the right configuration is selected (under striped in red). 

![10.png](images/10.png)

12. It should now all work!!! Do make sure you have atleast **Postgres** container running.

![11.png](images/11.png)
