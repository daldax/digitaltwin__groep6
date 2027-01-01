package com.digitaltwin_test2.Exception;

public class ModelNotAvailableException extends Exception{

    /// This exception is thrown when the given model in unavailable
    public ModelNotAvailableException(String message){
        super(message);
    }
}
