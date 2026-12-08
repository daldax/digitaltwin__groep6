# Setup spring-boot for Intelij
After following this guide and creating your configuration, it should automatically save it inside the .idea folder. This means you dont have to do this everytime you want to start spring-boot.

### Entry point of application

1. Open intelij in the backend [/backend](/backend) folder so the IDE recognizes its spring-boot.

2. Click the ```Run / debug configuration``` button. (the logo and text inside the button could be different from yours, that doesn't matter, just click it)

![1.png](images/1.png)

3. Click  ```Edit Configurations...``` button.

![2.png](images/2.png)


4. Click the ```+``` button.

![3.png](images/3.png)


5. Click ```Application```.

![4.png](images/4.png)

6. Click the small ```Browse...``` button in the ```Main class``` field.

![5.png](images/5.png)

7. Click on the `Project` tab. Select ```DigitaltwinTest2Application``` class file in [/backend/src/main/java/com/digitaltwin_test2/DigitaltwinTest2Application.java](/backend/src/main/java/com/digitaltwin_test2/DigitaltwinTest2Application.java) (wat een kut naam jezus) and click ```OK```.

![6.png](images/6.png)


<br>

### Enviroment variables
Now we are going to set the environment variables that will be used inside spring-boot. This will for example tell spring-boot how to access the database. This is normally configured through docker.


8.  Click the ```Browse for .env files and scripts``` button with a folder icon.

![7.png](images/7.png)


9. Look for and select the [.env.dev](../../.env.dev) environment file. This should be included in the repository. And click ```OK```.

![8.png](images/8.png)

10. Click ```OK```. The configuration is done!

![9.png](images/9.png)


### Start server

Now you can click the green play button. Make sure your configuration is selected (under striped in red, i named mine Spring-boot). 

![10.png](images/10.png)


It should now all work!!! Do make sure you have atleast **MariaDB** container running.

![11.png](images/11.png)