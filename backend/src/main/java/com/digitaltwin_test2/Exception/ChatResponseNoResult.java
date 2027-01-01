package com.digitaltwin_test2.Exception;

public class ChatResponseNoResult extends Exception {

    /// This exception is thrown when the chat response contains no result.
    public ChatResponseNoResult(String message){
        super(message);
    }
}
