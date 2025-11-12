


"use client";

import React, { useState } from "react";
import { Box, Tabs, Tab, Paper } from "@mui/material";
import PrivateChat from "@/app/social-components/chat/PrivateChat ";
import GroupChat from "@/app/social-components/chat/GroupChat ";

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState<"personal" | "group">("personal");

  return (
    <Box sx={{ height: "100vh", p: 2 }}>
      {/* Top Tab Buttons */}
      <Paper sx={{ p: 1, borderRadius: 2, display: "inline-block" }}>
        <Tabs
          value={activeTab}
          onChange={(_, newVal) => setActiveTab(newVal)}
          sx={{
            "& .MuiTabs-flexContainer": {
              gap: 1,
            },
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              borderRadius: "8px",
              minWidth: "140px",
              color: "gray",
              border: "1px solid #ccc",
            },
            "& .Mui-selected": {
              bgcolor: "#38CAB5",
              color: "white",
              borderColor: "#38CAB5",
            },
          }}
        >
          <Tab value="personal" label="Personal Chat" />
          <Tab value="group" label="Group Chat" />
        </Tabs>
      </Paper>

      {/* Conditional Rendering */}
      <Box sx={{ mt: 2 }}>
        {activeTab === "personal" ? <PrivateChat /> : <GroupChat />}
      </Box>
    </Box>
  );
}
