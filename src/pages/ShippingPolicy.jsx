import React from 'react';
import PolicyPage from '../components/PolicyPage';
import { policies } from '../content/policies';

export default function ShippingPolicy() {
  return <PolicyPage policy={policies['shipping-policy']} />;
}
