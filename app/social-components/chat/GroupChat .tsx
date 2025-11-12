

"use client";

import React, { useEffect, useState, useRef } from "react";
import io, { Socket } from "socket.io-client";
import {
    Box,
    Paper,
    Typography,
    TextField,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Avatar,
    Chip,
    InputAdornment,
    IconButton,
    Divider,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Checkbox,
    ListItemAvatar,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CircleIcon from "@mui/icons-material/Circle";

const THEME_COLOR = "rgb(56, 202, 181)";
const SOCKET_URL = "http://localhost:3001"; // ✅ your backend

export default function GroupChat() {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [groups, setGroups] = useState<any[]>([]);
    const [users, setUsers] = useState<any[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [messageInput, setMessageInput] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [openModal, setOpenModal] = useState(false);
    const [newGroupName, setNewGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const currentUser = { id: "frontend_dev", name: "Ayesha" }; // Replace later with logged-in user

    // --- Auto scroll messages ---
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);



    // --- Connect Socket.IO ---
    useEffect(() => {
        const s = io(SOCKET_URL, { transports: ["websocket"] });
        setSocket(s);

        s.emit("user:join", {
            userId: currentUser.id,
            userName: currentUser.name,
            email: `${currentUser.name}@example.com`,
        });

        // 🔹 Real-time syncs
        s.on("users:updated", setUsers);
        s.on("groups:updated", setGroups);
        s.on("group:message:receive", (msg) => {
            if (msg.groupId === selectedGroup) setMessages((prev) => [...prev, msg]);
        });
        s.on("group:messages:history", setMessages);

        // 🔹 Initial data
        fetch(`${SOCKET_URL}/api/users`).then((r) => r.json()).then(setUsers);
        fetch(`${SOCKET_URL}/api/groups`).then((r) => r.json()).then(setGroups);

        return () => s.disconnect();
    }, []); 






    // --- Fetch initial users/groups ---
    useEffect(() => {
        fetch(`${SOCKET_URL}/api/users`)
            .then((res) => res.json())
            .then(setUsers);
        fetch(`${SOCKET_URL}/api/groups`)
            .then((res) => res.json())
            .then(setGroups);
    }, []);

    // --- Group selection ---
    const handleSelectGroup = (groupId: string) => {
        setSelectedGroup(groupId);
        socket?.emit("group:messages:get", groupId);
    };

    const handleCreateGroup = () => {
        if (newGroupName.trim() && selectedUsers.length > 0) {
            const newGroup = {
                id: `group_${Date.now()}`,
                name: newGroupName.trim(),
                members: [currentUser.id, ...selectedUsers],
            };

            socket?.emit("group:create", newGroup);

            setGroups((prev) => [...prev, newGroup]);

            setNewGroupName("");
            setSelectedUsers([]);
            setOpenModal(false);
        }
    };


    // --- Send group message ---
    const handleSendMessage = () => {
        if (!messageInput.trim() || !selectedGroup) return;
        const msgData = {
            groupId: selectedGroup,
            from: currentUser.id,
            message: messageInput.trim(),
        };
        socket?.emit("group:message:send", msgData);
        setMessages((prev) => [...prev, msgData]);
        setMessageInput("");
    };

    // --- Toggle user selection ---
    const handleToggleUser = (userId: string) => {
        setSelectedUsers((prev) =>
            prev.includes(userId)
                ? prev.filter((id) => id !== userId)
                : [...prev, userId]
        );
    };

    // --- Filter groups by name ---
    const filteredGroups = groups.filter((g) =>
        g.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                gap: 2,
                height: "80vh",
            }}
        >
            {/* Sidebar — Group List */}
            <Paper
                sx={{
                    width: { xs: "100%", md: 300 },
                    display: "flex",
                    flexDirection: "column",
                    p: 1.5,
                    borderRadius: 2,
                    boxShadow: 3,
                }}
            >
                <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                    Groups
                </Typography>

                {/* Search */}
                <TextField
                    size="small"
                    placeholder="Search group"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ color: "gray" }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        mb: 1.5,
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "8px",
                            background: "#fff",
                        },
                    }}
                />

                <Button
                    variant="contained"
                    startIcon={<PersonAddIcon />}
                    fullWidth
                    sx={{
                        mb: 2,
                        bgcolor: THEME_COLOR,
                        color: "white",
                        fontWeight: 600,
                        borderRadius: "8px",
                        textTransform: "none",
                        "&:hover": { bgcolor: THEME_COLOR },
                    }}
                    onClick={() => setOpenModal(true)}
                >
                    Create New Group
                </Button>

                <Divider sx={{ mb: 1 }} />

                <List sx={{ flex: 1, overflowY: "auto" }}>
                    {filteredGroups.length > 0 ? (
                        filteredGroups.map((group) => (
                            <ListItem key={group.id} disablePadding>
                                <ListItemButton
                                    selected={selectedGroup === group.id}
                                    onClick={() => handleSelectGroup(group.id)}
                                >
                                    <Avatar sx={{ mr: 2, bgcolor: THEME_COLOR }}>
                                        {group.name.charAt(0).toUpperCase()}
                                    </Avatar>
                                    <ListItemText
                                        primary={group.name}
                                        secondary={`${group.members.length} members`}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))
                    ) : (
                        <Typography
                            variant="body2"
                            sx={{
                                textAlign: "center",
                                py: 3,
                                color: "text.secondary",
                                fontStyle: "italic",
                            }}
                        >
                            No group found
                        </Typography>
                    )}
                </List>
            </Paper>

            {/* Chat Area */}
            <Paper sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
                {selectedGroup ? (
                    <>
                        {/* Header */}
                        <Box
                            sx={{
                                backgroundColor: THEME_COLOR,
                                color: "white",
                                px: 2,
                                py: 1.5,
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                            }}
                        >
                            <Avatar sx={{ bgcolor: "white", color: THEME_COLOR }}>G</Avatar>
                            <Box>
                                <Typography variant="h6">
                                    {groups.find((g) => g.id === selectedGroup)?.name}
                                </Typography>
                                <Typography variant="body2">Group Chat</Typography>
                            </Box>
                        </Box>

                        {/* Messages */}
                        <Box sx={{ flex: 1, overflow: "auto", p: 2, bgcolor: "grey.50" }}>
                            {messages.map((msg, idx) => (
                                <Box
                                    key={idx}
                                    sx={{
                                        display: "flex",
                                        justifyContent:
                                            msg.from === currentUser.id ? "flex-end" : "flex-start",
                                        mb: 1,
                                    }}
                                >
                                    <Paper
                                        sx={{
                                            p: 1,
                                            px: 2,
                                            maxWidth: "70%",
                                            bgcolor:
                                                msg.from === currentUser.id
                                                    ? THEME_COLOR
                                                    : "rgba(0,0,0,0.05)",
                                            color: msg.from === currentUser.id ? "white" : "black",
                                            borderRadius: 3,
                                        }}
                                    >
                                        <Typography variant="body2">{msg.message}</Typography>
                                    </Paper>
                                </Box>
                            ))}
                            <div ref={messagesEndRef} />
                        </Box>

                        {/* Input */}
                        <Box sx={{ display: "flex", gap: 1, p: 2 }}>
                            <TextField
                                fullWidth
                                placeholder="Type a message..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <IconButton sx={{ color: THEME_COLOR }}>
                                                <AttachFileIcon />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={handleSendMessage}
                                                sx={{
                                                    bgcolor: THEME_COLOR,
                                                    color: "white",
                                                    "&:hover": { bgcolor: THEME_COLOR },
                                                }}
                                            >
                                                <SendIcon />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </>
                ) : (
                    <Box
                        sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Typography variant="h6" color="text.secondary">
                            Select a group to start chatting
                        </Typography>
                    </Box>
                )}
            </Paper>

            {/* Create Group Modal */}
            <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
                <DialogTitle sx={{ fontWeight: 600 }}>Create New Group</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        label="Group Name"
                        variant="outlined"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        sx={{ mt: 1, mb: 2 }}
                    />

                    <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                        Select Users
                    </Typography>

                    <List sx={{ maxHeight: 250, overflowY: "auto" }}>
                        {users.map((user) => (
                            <ListItem key={user.id} dense disablePadding>
                                <ListItemButton onClick={() => handleToggleUser(user.id)}>
                                    <ListItemAvatar>
                                        <Avatar sx={{ bgcolor: THEME_COLOR }}>
                                            {user.name.charAt(0).toUpperCase()}
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText primary={user.name} />
                                    <Chip
                                        icon={
                                            <CircleIcon
                                                sx={{
                                                    fontSize: 10,
                                                    color: user.online ? "#00ff00" : "gray",
                                                }}
                                            />
                                        }
                                        label={user.online ? "Active" : "Offline"}
                                        size="small"
                                        sx={{
                                            bgcolor: user.online
                                                ? "rgba(0,255,0,0.15)"
                                                : "rgba(0,0,0,0.08)",
                                            fontWeight: 500,
                                            mr: 1,
                                        }}
                                    />
                                    <Checkbox
                                        checked={selectedUsers.includes(user.id)}
                                        sx={{ color: THEME_COLOR }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenModal(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        disabled={!newGroupName.trim() || selectedUsers.length === 0}
                        sx={{
                            bgcolor: THEME_COLOR,
                            "&:hover": { bgcolor: THEME_COLOR },
                        }}
                        onClick={handleCreateGroup}
                    >
                        Create
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
