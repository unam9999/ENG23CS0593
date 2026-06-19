import React, { useState } from 'react';
import { 
  Box, Card, CardContent, Typography, List, ListItem, 
  ListItemButton, ListItemText, Chip, CircularProgress, 
  Alert, Pagination, Select, MenuItem, FormControl, InputLabel,
  Stack, TextField
} from '@mui/material';
import { useNotifications, useViewedNotifications } from '../hooks/useNotifications';

// Map types to colors for Chips
const getTypeColor = (type) => {
  switch (type) {
    case 'Placement': return 'success';
    case 'Result': return 'info';
    case 'Event': return 'warning';
    default: return 'default';
  }
};

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [typeFilter, setTypeFilter] = useState('All');

  // Fetch from API via custom hook
  const { notifications, loading, error } = useNotifications({
    page,
    limit,
    notification_type: typeFilter === 'All' ? undefined : typeFilter
  });

  const { isViewed, markAsViewed } = useViewedNotifications();

  const handleNotificationClick = (id) => {
    markAsViewed(id);
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Type</InputLabel>
          <Select
            value={typeFilter}
            label="Type"
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1); // Reset page on filter change
            }}
          >
            <MenuItem value="All">All Types</MenuItem>
            <MenuItem value="Placement">Placement</MenuItem>
            <MenuItem value="Result">Result</MenuItem>
            <MenuItem value="Event">Event</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Items per page"
          type="number"
          size="small"
          value={limit}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (val > 0) {
              setLimit(val);
              setPage(1);
            }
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
            <CircularProgress />
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ p: 5, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">No notifications found.</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {notifications.map((notif, index) => {
              const viewed = isViewed(notif.ID);
              return (
                <React.Fragment key={notif.ID}>
                  <ListItem disablePadding divider={index !== notifications.length - 1}>
                    <ListItemButton 
                      onClick={() => handleNotificationClick(notif.ID)}
                      sx={{ 
                        py: 2,
                        bgcolor: viewed ? 'transparent' : 'rgba(25, 118, 210, 0.04)',
                        transition: 'background-color 0.3s'
                      }}
                    >
                      <Box sx={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 2 }}>
                        {/* Unread indicator */}
                        <Box sx={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          bgcolor: viewed ? 'transparent' : 'primary.main',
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

      {!loading && notifications.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination 
            count={10} // Hardcoded fallback count since our mock API doesn't return total pages
            page={page} 
            onChange={(e, value) => setPage(value)} 
            color="primary" 
          />
        </Box>
      )}
    </Box>
  );
}
