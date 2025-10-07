import { use, useEffect, useRef, useState } from "react";

const PrivateChat =({
    currentUser,
    recipientUser,
    userColor,
    stompClient,
    onClose,
    registerPrivateMessageHandler,
    unregisterPrivateMessageHandler
}) => {
    const [messages, setMessages] = useState([]);
    const [message, setMessage]= useState("");
    const [loading, setLoading] = useState(true);
    const messageEndRef = useRef();
    const messageIdRef = useRef(new Set());

    const scrollToBottom = () => {
        messageEndRef.current?.scrollIntoView({behavior:"smooth"});
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const createMessageId = (msg) => {
        return `${msg.sender}-${msg.recipient}-${msg.content}-${msg.timestamp}`;
    };

    useEffect(() => {
        let isMounted = true;

        const loadMessageHistory = async () => {
            try{
                const response = await fetch(`http://localhost:8080/api/messages/private?user1=${currentUser}&user2=${recipientUser}`);
                if(response.ok && isMounted){
                    const history = await response.json();
                    const processedHistory = history.map(msg => {
                        const messageId = msg.id || createMessageId(msg);
                        return {
                            ...msg,
                            id: messageId
                        };
                    });
                    messageIdRef.current.clear();
                    processedHistory.forEach(msg => {
                        messageIdRef.current.add(msg.id);
                    });
                    setMessages(processedHistory);
                }
            }
            catch(error){
                console.error("Error loading message history", error);
            }

            finally{
                if(isMounted){
                    setLoading(false);
                }
            }
        }; 
        loadMessageHistory();
        registerPrivateMessageHandler(recipientUser,handleIncomingPrivateMessage);

        return () => {
            isMounted = false;
            unregisterPrivateMessageHandler(recipientUser);
        }
    }, [currentUser, recipientUser, registerPrivateMessageHandler, unregisterPrivateMessageHandler]);

    handleIncomingPrivateMessage = (privateMessage) => {

        const messageId = privateMessage.id || createMessageId(privateMessage);
        const isOwnMessage = privateMessage.sender === currentUser;

        const isRelevantMessage = 
        (privateMessage.sender === currentUser && privateMessage.recipient === recipientUser) ||
        (privateMessage.sender === recipientUser && privateMessage.recipient === currentUser);

        if(isRelevantMessage && !isOwnMessage) {
            if(!messageIdRef.current.has(messageId)){
                const newMessage = {
                    ...privateMessage,
                    id: messageId
                };

                messageIdRef.current.add(messageId);
                setMessages( prev => [...prev, newMessage]);
            }
        }
    };

    const sendPrivateMessage = (e) => {
        e.preventDefault();

        if(message.trim() && stompClient.current && stompClient.current.connected){
            const timestamp = new Date();
            const privateMessage = {
                sender: currentUser,
                recipient: recipientUser,
                content: message.trim(),
                timestamp: timestamp,
                type: "PRIVATE_MESSAGE",
                color: userColor
            };
            const messageId = createMessageId(privateMessage);
            const messageWithId = {
                ...privateMessage,
                id: messageId
            };

            if(!messageIdRef.current.has(messageId)){
                messageIdRef.current.add(messageId);
                setMessages(prev => [...prev, messageWithId]);
            }

            try{
                if(stompClient.current.connected){
                    stompClient.current.send("/app/chat.sendMessage",{}, JSON.stringify(privateMessage));
                    setMessage("");
                }
                else{
                    setMessages(prev => prev.filter(msg => msg.id !== messageId));
                    messageIdRef.current.delete(messageId);
    
                }


            }
            catch(error){
                console.error("Error sending message", error);
                setMessages(prev => prev.filter(msg => msg.id !== messageId));
                messageIdRef.current.delete(messageId);

            }
        }
    
    };
    const formatTime = (timestamp) => {
        return new Sate(timestamp).toLocaleTimeString('en-LK', {
            timezone: 'Asia/Colombo',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if(loading){
        return(
        <div classname="Private-chat-window">
            <div className="private-chat-header">
                <h3>{recipientUser}</h3>
                <button className="close-btn" onClick={onClose}>close</button>
            </div>
            <div className="loading"> Loading messages...</div>
        </div>
        );
  
    }


    return(
        <div className="private-chat-window">
            <div className="private-chat-header">
                <div className="recipient-info">
                    <div className="recipient-avatar">
                        {recipientUser.charAt(0).toUpperCase()}
                    </div>
                    <h3>{recipientUser}</h3>
                </div>
                <button className="close-btn" onClick={onClose}>close</button>
            </div>
            <div className="private-message-container">
                {message.length ===0?(
                    <div className="no-message">
                        <p>No message yet.Start the conversation!!!</p>
                    </div>
                ):(
                    message.map((msg) => (
                        <div key={msg.id} className={`private-message ${msg.sender === currentUser ? 'own-message' : 'received-message'}`}>
                            <div className="message-header">
                                <span className="sender-name"
                                style={{color: msg.sender || '#6b73FF'}}>
                                  {msg.sender === currentUser ? 'You' : msg.sender}
                                </span>
                                <span className="timestamp">
                                    {formatTime(msg.timestamp)}
                                    </span>"  
                            </div>
                            <div className="message-content">
                                {msg.content}
                            </div>
                        </div>
                    )
                )
                )}
                <div ref={messageEndRef}></div>
            </div>

            <div className="private-message-input-container">
                <form onSubmit={sendPrivateMessage} className="private-message-form">
                    <input
                    type="text"
                    placeholder={`Message ${recipientUser}...`}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="private-message-input"
                    maxLength={500}
                    />
        
                    <button type="submit" disable={!message.trim()} className="private-send-button">Send</button>
                </form>
            </div>
        </div>
    );
};

export default PrivateChat;
