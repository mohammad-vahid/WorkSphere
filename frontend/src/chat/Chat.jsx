import { useEffect, useRef, useState } from "react";
import api from "../api";
import "./Chat.css";
import { io } from "socket.io-client";

function Chat({ currentUser }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showNewChat, setShowNewChat] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [chatType, setChatType] = useState("Direct");
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [creatingChat, setCreatingChat] = useState(false);
  const socketRef = useRef(null);
  const selectedConversationRef = useRef(null);
  const [showParticipants, setShowParticipants] = useState(false);

  const messagesEndRef = useRef(null);
  const currentUserId = Number(currentUser?.id);

  useEffect(() => {
    loadConversations();
    loadUnreadCounts();
  }, []);
  useEffect(() => {
    const token = localStorage.getItem("worksphere_token");

    if (!token) {
      console.error("No authentication token found.");
      return;
    }

    const socket = io("http://localhost:3000/chat", {
      auth: {
        token,
      },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to WorkSphere chat:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.error("Chat connection error:", error.message);
    });
    socket.on("newMessage", (message) => {
      const activeConversation = selectedConversationRef.current;

      if (
        !activeConversation ||
        Number(message.conversationId) !== Number(activeConversation.id)
      ) {
        return;
      }

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (item) => Number(item.id) === Number(message.id),
        );

        if (alreadyExists) {
          return previous;
        }

        return [...previous, message];
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadConversations() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/chat/conversations");
      setConversations(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load conversations.");
    } finally {
      setLoading(false);
    }
  }

  async function loadUnreadCounts() {
    try {
      const response = await api.get("/chat/unread-count");

      const counts = {};

      response.data.conversations.forEach((item) => {
        counts[item.conversationId] = item.unreadCount;
      });

      setUnreadCounts(counts);
    } catch (err) {
      console.error("Could not load unread counts:", err);
    }
  }

  async function openNewChat() {
    try {
      setError("");

      const response = await api.get("/employees");

      const employeeList = Array.isArray(response.data) ? response.data : [];

      setEmployees(
        employeeList.filter(
          (employee) => Number(employee.id) !== currentUserId,
        ),
      );

      setSelectedEmployees([]);
      setGroupName("");
      setChatType("Direct");
      setShowNewChat(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load employees.");
    }
  }
  async function createConversation() {
    if (selectedEmployees.length === 0) {
      setError("Please select at least one employee.");
      return;
    }

    if (chatType === "Group" && !groupName.trim()) {
      setError("Please enter a group name.");
      return;
    }

    try {
      setCreatingChat(true);
      setError("");

      const response = await api.post("/chat/conversations", {
        type: chatType,
        name: chatType === "Group" ? groupName.trim() : undefined,
        participantIds: selectedEmployees,
      });

      setShowNewChat(false);
      setSelectedEmployees([]);
      setGroupName("");

      await loadConversations();

      console.log("Conversation created:", response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create conversation.");
    } finally {
      setCreatingChat(false);
    }
  }

  async function openConversation(conversation) {
    const previousConversation = selectedConversationRef.current;

    if (previousConversation) {
      socketRef.current?.emit("leaveConversation", {
        conversationId: previousConversation.id,
      });
    }

    setSelectedConversation(conversation);
    selectedConversationRef.current = conversation;

    socketRef.current?.emit("joinConversation", {
      conversationId: conversation.id,
    });
    setMessages([]);
    setError("");

    try {
      const response = await api.get(
        `/chat/conversations/${conversation.id}/messages`,
      );

      setMessages(response.data);

      await api.patch(`/chat/conversations/${conversation.id}/read`);

      setUnreadCounts((previous) => ({
        ...previous,
        [conversation.id]: 0,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load messages.");
    }
  }

  async function sendMessage(event) {
    event.preventDefault();

    const content = newMessage.trim();

    if (!content || !selectedConversation || sending) {
      return;
    }

    if (!socketRef.current?.connected) {
      setError("Chat connection is not available.");
      return;
    }

    setSending(true);
    setError("");

    socketRef.current.emit(
      "sendMessage",
      {
        conversationId: selectedConversation.id,
        content,
      },
      (response) => {
        if (!response || !response.id) {
          setError(
            response?.message ||
              "The server did not confirm saving the message.",
          );
          setSending(false);
          return;
        }

        setMessages((previous) => {
          const exists = previous.some(
            (message) => Number(message.id) === Number(response.id),
          );

          return exists ? previous : [...previous, response];
        });

        setNewMessage("");
        setSending(false);
      },
    );
  }

  function getConversationName(conversation) {
    if (conversation.type === "Group") {
      return conversation.name || "Unnamed group";
    }

    const otherMember = conversation.members?.find(
      (member) => Number(member.employeeId) !== currentUserId,
    );

    return (
      otherMember?.employee?.name ||
      `Employee #${otherMember?.employeeId || "Unknown"}`
    );
  }

  function getSenderName(senderId) {
    if (Number(senderId) === currentUserId) {
      return "You";
    }

    const sender = selectedConversation?.members?.find(
      (member) => Number(member.employeeId) === Number(senderId),
    );

    return sender?.employee?.name || "Unknown employee";
  }

  function formatTime(date) {
    if (!date) return "";

    return new Date(date).toLocaleString([], {
      dateStyle: "short",
      timeStyle: "short",
    });
  }

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h2>Messages</h2>

          <div className="chat-header-actions">
            <button className="new-chat-button" onClick={openNewChat}>
              + New Chat
            </button>

            <button
              className="chat-refresh-button"
              onClick={loadConversations}
              title="Refresh conversations"
            >
              ↻
            </button>
          </div>
        </div>

        {loading ? (
          <p className="chat-empty">Loading conversations...</p>
        ) : conversations.length === 0 ? (
          <p className="chat-empty">No conversations yet.</p>
        ) : (
          <div className="conversation-list">
            {conversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`conversation-item ${
                  selectedConversation?.id === conversation.id ? "selected" : ""
                }`}
                onClick={() => openConversation(conversation)}
              >
                <div className="conversation-avatar">
                  {getConversationName(conversation).charAt(0).toUpperCase()}
                </div>

                <div className="conversation-info">
                  <strong>{getConversationName(conversation)}</strong>

                  <span>
                    {conversation.type === "Group"
                      ? "Group chat"
                      : "Direct message"}
                  </span>
                </div>

                {unreadCounts[conversation.id] > 0 && (
                  <span className="unread-badge">
                    {unreadCounts[conversation.id]}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chat-main">
        {!selectedConversation ? (
          <div className="chat-welcome">
            <h2>Your messages</h2>
            <p>Select a conversation to start chatting.</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <div>
                <h2
                  className={
                    selectedConversation.type === "Group"
                      ? "clickable-group-title"
                      : ""
                  }
                  onClick={() => {
                    if (selectedConversation.type === "Group") {
                      setShowParticipants(true);
                    }
                  }}
                >
                  {getConversationName(selectedConversation)}
                </h2>

                <span>
                  {selectedConversation.type === "Group"
                    ? "Group conversation · Click to view participants"
                    : "Direct conversation"}
                </span>
              </div>
            </div>

            <div className="message-list">
              {messages.length === 0 ? (
                <p className="chat-empty">
                  No messages yet. Send the first message!
                </p>
              ) : (
                messages.map((message) => {
                  const isMine = Number(message.senderId) === currentUserId;

                  return (
                    <div
                      key={message.id}
                      className={`message-row ${isMine ? "mine" : "theirs"}`}
                    >
                      <div className="message-bubble">
                        {!isMine && (
                          <strong className="message-sender">
                            {getSenderName(message.senderId)}
                          </strong>
                        )}

                        <p>{message.content}</p>

                        <span className="message-time">
                          {formatTime(message.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-area" onSubmit={sendMessage}>
              <input
                type="text"
                value={newMessage}
                onChange={(event) => setNewMessage(event.target.value)}
                placeholder="Write a message..."
                maxLength={10000}
              />

              <button type="submit" disabled={!newMessage.trim() || sending}>
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </>
        )}
        {showNewChat && (
          <div className="new-chat-overlay">
            <div className="new-chat-modal">
              <div className="new-chat-modal-header">
                <h2>Start a Conversation</h2>

                <button type="button" onClick={() => setShowNewChat(false)}>
                  ×
                </button>
              </div>

              <label>Conversation Type</label>

              <select
                value={chatType}
                onChange={(event) => {
                  setChatType(event.target.value);
                  setSelectedEmployees([]);
                }}
              >
                <option value="Direct">Direct Message</option>
                <option value="Group">Group Chat</option>
              </select>

              {chatType === "Group" && (
                <>
                  <label>Group Name</label>

                  <input
                    type="text"
                    value={groupName}
                    onChange={(event) => setGroupName(event.target.value)}
                    placeholder="Enter group name"
                  />
                </>
              )}

              <label>Select Employees</label>

              <div className="employee-selection-list">
                {employees.map((employee) => (
                  <label key={employee.id} className="employee-selection-item">
                    <input
                      type="checkbox"
                      checked={selectedEmployees.includes(Number(employee.id))}
                      onChange={(event) => {
                        const employeeId = Number(employee.id);

                        if (event.target.checked) {
                          if (chatType === "Direct") {
                            setSelectedEmployees([employeeId]);
                          } else {
                            setSelectedEmployees((previous) => [
                              ...previous,
                              employeeId,
                            ]);
                          }
                        } else {
                          setSelectedEmployees((previous) =>
                            previous.filter((id) => id !== employeeId),
                          );
                        }
                      }}
                    />

                    <span>{employee.name}</span>
                  </label>
                ))}
              </div>

              <div className="new-chat-modal-actions">
                <button type="button" onClick={() => setShowNewChat(false)}>
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={createConversation}
                  disabled={creatingChat || selectedEmployees.length === 0}
                >
                  {creatingChat ? "Creating..." : "Create Conversation"}
                </button>
              </div>
            </div>
          </div>
        )}
        {showParticipants && selectedConversation && (
          <div className="new-chat-overlay">
            <div className="new-chat-modal">
              <div className="new-chat-modal-header">
                <h2>Group Participants</h2>

                <button
                  type="button"
                  onClick={() => setShowParticipants(false)}
                >
                  ×
                </button>
              </div>

              <div className="employee-selection-list">
                {selectedConversation.members?.map((member) => (
                  <div
                    key={member.employeeId}
                    className="employee-selection-item"
                  >
                    <div className="conversation-avatar">
                      {(member.employee?.name || "U").charAt(0).toUpperCase()}
                    </div>

                    <div className="conversation-info">
                      <strong>
                        {member.employee?.name ||
                          `Employee #${member.employeeId}`}
                      </strong>

                      <span>
                        {member.role === "Owner" ? "Group Owner" : "Member"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {error && <div className="chat-error">{error}</div>}
      </div>
    </div>
  );
}

export default Chat;
