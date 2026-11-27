import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Badge, TypeBadge, ConditionBadge, AvailabilityBadge } from '../components/Badge';

describe('Badge Components', () => {
  it('renders default badge with children text', () => {
    render(<Badge>Sample Tag</Badge>);
    expect(screen.getByText('Sample Tag')).toBeInTheDocument();
  });

  it('renders TypeBadge for Borrow', () => {
    render(<TypeBadge type="Borrow" />);
    expect(screen.getByText('Borrow')).toBeInTheDocument();
  });

  it('renders TypeBadge for Exchange', () => {
    render(<TypeBadge type="Exchange" />);
    expect(screen.getByText('Exchange')).toBeInTheDocument();
  });

  it('renders TypeBadge for Donate', () => {
    render(<TypeBadge type="Donate" />);
    expect(screen.getByText('Free Donation')).toBeInTheDocument();
  });

  it('renders ConditionBadge for Like New', () => {
    render(<ConditionBadge condition="Like New" />);
    expect(screen.getByText('Like New')).toBeInTheDocument();
  });

  it('renders AvailabilityBadge for Available and Borrowed', () => {
    const { rerender } = render(<AvailabilityBadge status="Available" />);
    expect(screen.getByText('Available')).toBeInTheDocument();

    rerender(<AvailabilityBadge status="Borrowed" />);
    expect(screen.getByText('Currently Borrowed')).toBeInTheDocument();
  });
});
