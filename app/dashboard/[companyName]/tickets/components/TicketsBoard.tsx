"use client";

import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Avatar,
  Grid,
  IconButton,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

// Ticket Interface
interface Ticket {
  id: string;
  subject: string;
  priority: string;
  due: string;
  status: string;
  initials: string;
}

type StatusType = "Open" | "Resolved" | "Pending" | "Closed";

// Colors for headers
const statusColors: Record<StatusType, string> = {
  Open: "#00bcd4",
  Resolved: "#fbc02d",
  Pending: "#ef5350",
  Closed: "#4caf50",
};

// Initial Data
const initialTickets: Record<StatusType, Ticket[]> = {
  Open: [
    {
      id: "#INC68",
      subject: "Test Subject",
      priority: "High",
      due: "Was Due Till 01/30/2025",
      status: "New",
      initials: "JO",
    },
  ],
  Resolved: [],
  Pending: [
    {
      id: "#SR745",
      subject: "Request For: Treter",
      priority: "High",
      due: "Not Planned",
      status: "New",
      initials: "MT",
    },
    {
      id: "#INC664",
      subject: "TEST",
      priority: "High",
      due: "Was Due Till 02/20/2025",
      status: "New",
      initials: "AN",
    },
  ],
  Closed: [
    {
      id: "#SR635",
      subject: "Request For: Test Subject",
      priority: "High",
      due: "Closed: Just now",
      status: "New",
      initials: "FA",
    },
  ],
};

export default function TicketsBoard() {
  const [tickets, setTickets] =
    useState<Record<StatusType, Ticket[]>>(initialTickets);

  // Handle drag end
  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceCol = source.droppableId as StatusType;
    const destCol = destination.droppableId as StatusType;

    // If dropped in same column
    if (sourceCol === destCol) {
      const reordered = Array.from(tickets[sourceCol]);
      const [movedItem] = reordered.splice(source.index, 1);
      reordered.splice(destination.index, 0, movedItem);
      setTickets({ ...tickets, [sourceCol]: reordered });
    } else {
      // Moving between columns
      const sourceItems = Array.from(tickets[sourceCol]);
      const destItems = Array.from(tickets[destCol]);
      const [movedItem] = sourceItems.splice(source.index, 1);
      destItems.splice(destination.index, 0, movedItem);

      setTickets({
        ...tickets,
        [sourceCol]: sourceItems,
        [destCol]: destItems,
      });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Box
        sx={{
          display: "flex",
          gap: 3,
          p: 3,
          flexWrap: "wrap",
          bgcolor: "#fff",
          minHeight: "100vh",
        }}
      >
        {(Object.keys(tickets) as StatusType[]).map((status) => (
          <Droppable droppableId={status} key={status}>
            {(provided) => (
              <Box
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{
                  flex: "1 1 300px",
                  bgcolor: "#f3f4f6",
                  borderRadius: 2,
                  p: 2,
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 420,
                  maxHeight: "auto",
                  boxShadow: "0px 1px 3px rgba(0,0,0,0.05)",
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mb: 2,
                    borderBottom: `3px solid ${statusColors[status]}`,
                    pb: 1,
                  }}
                >
                  <Chip
                    label={
                      <Typography sx={{ fontWeight: 600, fontSize: 12 }}>
                        {tickets[status].length.toString().padStart(2, "0")}
                      </Typography>
                    }
                    sx={{
                      mr: 1,
                      backgroundColor: statusColors[status],
                      color: "white",
                    }}
                    size="small"
                  />
                  <Typography
                    sx={{ fontWeight: 600, color: statusColors[status] }}
                  >
                    {status}
                  </Typography>
                </Box>

                {/* Cards */}
                {tickets[status].length === 0 ? (
                  <Typography
                    sx={{
                      color: "gray",
                      mt: 2,
                      textAlign: "center",
                      fontSize: 14,
                    }}
                  >
                    No Tickets
                  </Typography>
                ) : (
                  <Grid container direction="column" gap={2}>
                    {tickets[status].map((ticket, index) => (
                      <Draggable
                        draggableId={ticket.id}
                        index={index}
                        key={ticket.id}
                      >
                        {(provided, snapshot) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            sx={{
                              borderRadius: 2,
                              boxShadow: snapshot.isDragging
                                ? "0px 4px 10px rgba(0,0,0,0.15)"
                                : "0px 2px 6px rgba(0,0,0,0.08)",
                              bgcolor: "white",
                              transition: "all 0.2s ease",
                            }}
                          >
                            <CardContent>
                              {/* Header */}
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  mb: 1,
                                }}
                              >
                                <Typography
                                  sx={{ color: "#1976d2", fontWeight: 600 }}
                                >
                                  {ticket.id}
                                </Typography>
                                <Chip
                                  label={ticket.status}
                                  size="small"
                                  sx={{
                                    bgcolor: "#e8f5e9",
                                    color: "#43a047",
                                    fontWeight: 500,
                                    borderRadius: "8px",
                                    px: 1,
                                    fontSize: 12,
                                  }}
                                />
                                <IconButton size="small">
                                  <MoreVertIcon fontSize="small" />
                                </IconButton>
                              </Box>

                              {/* Subject */}
                              <Typography sx={{ fontWeight: 500, mb: 1 }}>
                                {ticket.subject}
                              </Typography>

                              {/* Footer */}
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                  }}
                                >
                                  <PriorityHighIcon
                                    sx={{ color: "red", fontSize: 18 }}
                                  />
                                  <Typography sx={{ fontSize: 13 }}>
                                    {ticket.priority}
                                  </Typography>
                                  <AccessTimeIcon
                                    sx={{
                                      color: "#fbc02d",
                                      fontSize: 18,
                                      ml: 1,
                                    }}
                                  />
                                  <Typography sx={{ fontSize: 13 }}>
                                    {ticket.due}
                                  </Typography>
                                </Box>
                                <Avatar
                                  sx={{
                                    bgcolor: "#00bfa5",
                                    width: 28,
                                    height: 28,
                                    fontSize: 13,
                                  }}
                                >
                                  {ticket.initials}
                                </Avatar>
                              </Box>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Grid>
                )}
              </Box>
            )}
          </Droppable>
        ))}
      </Box>
    </DragDropContext>
  );
}
