import React, { useState, useMemo } from 'react';
import { 
  Box, Card, Typography, List, ListItem, 
  ListItemButton, Chip, CircularProgress, 
  Alert, Select, MenuItem, FormControl, InputLabel,
  Stack, TextField
} from '@mui/material';
import { useNotifications, useViewedNotifications } from '../hooks/useNotifications';

const getTypeColor = (type) => {
  switch (type) {
    case 'Placement': return 'success';
    case 'Result': return 'info';
    case 'Event': return 'warning';
    default: return 'default';
  }
};

const getPriorityWeight = (type) => {
  switch (type) {
    case 'Placement': return 3;
    case 'Result': return 2;
    case 'Event': return 1;
    default: return 0;
  }
};

export default function PriorityInboxPage() {
  const [n, setN] = useState(10);
  const [typeFilter, setTypeFilter] = useState('All');

  // We fetch a large batch or all to determine the top 'N' globally
  // In a real production app with millions of rows, the backend MUST support priority sorting.
  // Since the constraints say API only added limit, page, notification_type, we do priority locally.
  const { notifications, loading, error } = useNotifications({
    limit: 100, // Fetch a large batch to compute priority from
    notification_type: typeFilter === 'All' ? undefined : typeFilter
  });

  const { isViewed, markAsViewed } = useViewedNotifications();

  const handleNotificationClick = (id) => {
    markAsViewed(id);
  };

  const priorityNotifications = useMemo(() => {
    if (!notifications) return [];
    
    // Sort logic: Placement > Result > Event, then Recency (latest first)
    const sorted = [...notifications].sort((a, b) => {
      const weightA = getPriorityWeight(a.Type);
      const weightB = getPriorityWeight(b.Type);
      
      if (weightA !== weightB) {
        return weightB - weightA; // Descending weight
      }
      
      // If weights are equal, sort by Timestamp (descending)
      const timeA = new Date(a.Timestamp).getTime();
      const timeB = new Date(b.Timestamp).getTime();
      return timeB - timeA;
    });

    return sorted.slice(0, n);
  }, [notifications, n]);

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Type Filter</InputLabel>
          <Select
            value={typeFilter}
            label="Type Filter"
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Placement">Placement</MenuItem>
            <MenuItem value="Result">Result</MenuItem>
            <MenuItem value="Event">Event</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Top 'N' to display"
          type="number"
          size="small"
          value={n}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (val > 0) setN(val);
          }}
          sx={{ width: 150 }}
        />
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
            <CircularProgress color="secondary" />
          </Box>
        ) : priorityNotifications.length === 0 ? (
          <Box sx={{ p: 5, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">No priority notifications found.</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {priorityNotifications.map((notif, index) => {
              const viewed = isViewed(notif.ID);
              return (
                <React.Fragment key={notif.ID}>
                  <ListItem disablePadding divider={index !== priorityNotifications.length - 1}>
                    <ListItemButton 
                      onClick={() => handleNotificationClick(notif.ID)}
                      sx={{ 
                        py: 2,
                        bgcolor: viewed ? 'transparent' : 'rgba(156, 39, 176, 0.04)',
                        transition: 'background-color 0.3s'
                      }}
                    >
                      <Box sx={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 2 }}>
                        {/* Unread indicator with star for priority */}
                        <Box sx={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          bgcolor: viewed ? 'transparent' : 'secondary.main',
                          mt: 1.5,
                          flexShrink: 0
                        }} />
                        
                        <Box sx={{ flexGrow: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                            <Chip 
                              label={notif.Type} 
                              size="small" 
                              color={getTypeColor(notif.Type)} 
                              variant={viewed ? "outlined" : "filled"}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(notif.Timestamp).toLocaleString()}
                            </Typography>
                          </Stack>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              fontWeight: viewed ? 'normal' : 'bold',
                              color: viewed ? 'text.secondary' : 'text.primary'
                            }}
                          >
                            {notif.Message}
                          </Typography>
                        </Box>
                      </Box>
                    </ListItemButton>
                  </ListItem>
                </React.Fragment>
              );
            })}
          </List>
        )}
      </Card>
    </Box>
  );
}
