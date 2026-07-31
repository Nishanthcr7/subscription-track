import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';

interface Subscription {
  _id: string;
  name: string;
  price: number;
  currency: string;
  frequency: string;
  category: string;
  status: string;
  startDate: string;
  endDate: string;
  paymentMethod: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    currency: 'USD',
    frequency: 'monthly',
    category: 'ott',
    paymentMethod: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  const fetchSubscriptions = async () => {
    try {
      if (user?._id) {
        const response = await api.get(`/subscription/users/${user._id}`);
        setSubscriptions(response.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [user]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/subscription/create/sub', {
        ...formData,
        price: Number(formData.price),
      });
      handleClose();
      fetchSubscriptions();
    } catch (err) {
      console.error(err);
    }
  };

  const cancelSubscription = async (id: string) => {
    try {
      await api.post(`/subscription/${id}/cancel`);
      fetchSubscriptions();
    } catch (err) {
      console.error(err);
    }
  };

  const totalCost = subscriptions
    .filter(sub => sub.status === 'active')
    .reduce((acc, sub) => acc + sub.price, 0);

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" elevation={0} color="transparent" sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.05)', mb: 4, backdropFilter: 'blur(20px)', background: 'rgba(11, 15, 25, 0.7)' }}>
        <Toolbar sx={{ maxWidth: '1200px', width: '100%', mx: 'auto' }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Subscription Tracker
          </Typography>
          <Typography variant="body1" sx={{ mr: 3 }}>
            Hello, {user?.name}
          </Typography>
          <IconButton color="error" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper className="glass-panel glass-panel-hover" sx={{ p: 3, borderRadius: 4, position: 'relative', overflow: 'hidden' }}>
              <Box sx={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 60%)', animation: 'pulse-glow 4s infinite alternate', zIndex: 0 }} />
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Typography color="text.secondary" gutterBottom sx={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Active Subscriptions
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 'bold', background: 'linear-gradient(to right, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {subscriptions.filter(s => s.status === 'active').length}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper className="glass-panel glass-panel-hover" sx={{ p: 3, borderRadius: 4, position: 'relative', overflow: 'hidden', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <Box sx={{ position: 'absolute', top: '-50%', right: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 60%)', animation: 'pulse-glow 5s infinite alternate-reverse', zIndex: 0 }} />
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Typography sx={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6ee7b7' }} gutterBottom>
                  Total Monthly Cost
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#fff' }}>
                ${totalCost.toFixed(2)}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<AddIcon />}
                onClick={handleOpen}
                sx={{ py: 2, px: 4, borderRadius: 3, width: '100%' }}
              >
                Add Subscription
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 3 }}>
          Your Subscriptions
        </Typography>
        <Grid container spacing={3}>
          {subscriptions.map((sub) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={sub._id}>
              <Card className="glass-panel glass-panel-hover" sx={{ borderRadius: 4, height: '100%', display: 'flex', flexDirection: 'column', background: 'transparent' }}>
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {sub.name}
                    </Typography>
                    <Typography variant="caption" sx={{ 
                      px: 1.5, py: 0.5, borderRadius: 8, 
                      bgcolor: sub.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: sub.status === 'active' ? '#10b981' : '#ef4444',
                      border: `1px solid ${sub.status === 'active' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                      fontWeight: 'bold', letterSpacing: '0.05em'
                    }}>
                      {sub.status.toUpperCase()}
                    </Typography>
                  </Box>
                  <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold', background: 'linear-gradient(to right, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    ${sub.price} <Typography component="span" variant="body2" sx={{ color: 'text.secondary', fontWeight: 'normal' }}>/ {sub.frequency}</Typography>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Category: {sub.category}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Ends/Renews: {new Date(sub.endDate).toLocaleDateString()}
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2, pt: 0 }}>
                  {sub.status === 'active' && (
                    <Button fullWidth color="error" variant="outlined" onClick={() => cancelSubscription(sub._id)}>
                      Cancel Subscription
                    </Button>
                  )}
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Add Subscription Modal */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Add New Subscription</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Service Name"
              required
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              label="Price"
              type="number"
              required
              fullWidth
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />
            <TextField
              select
              label="Frequency"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            >
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="yearly">Yearly</MenuItem>
            </TextField>
            <TextField
              select
              label="Category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <MenuItem value="sport">Sport</MenuItem>
              <MenuItem value="ott">OTT</MenuItem>
              <MenuItem value="recharge">Recharge</MenuItem>
            </TextField>
            <TextField
              label="Payment Method"
              required
              fullWidth
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
            />
            <TextField
              label="Start Date"
              type="date"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose} color="inherit">Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={!formData.name || !formData.price || !formData.paymentMethod}>
            Add Subscription
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard;
