import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { ResourceCard } from '../components/ResourceCard';
import { AuthProvider } from '../context/AuthContext';

const mockResource = {
  _id: 'res-123',
  title: 'Introduction to Algorithms CLRS',
  description: 'Clean textbook in great condition.',
  category: 'Books',
  type: 'Borrow',
  condition: 'Like New',
  availability: 'Available',
  campusLocation: 'Central Library',
  department: 'Computer Science',
  images: ['https://example.com/clrs.jpg'],
  owner: {
    _id: 'user-456',
    name: 'Aarav Sharma',
    college: 'Apex College',
  },
};

describe('ResourceCard Component', () => {
  it('renders resource title, category, and owner name', () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <ResourceCard resource={mockResource} />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Introduction to Algorithms CLRS')).toBeInTheDocument();
    expect(screen.getByText('Books')).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('Like New')).toBeInTheDocument();
    expect(screen.getByText('Borrow')).toBeInTheDocument();
  });
});
