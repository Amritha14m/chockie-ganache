import React from 'react';
import PolicyPage from '../components/PolicyPage';
import { policies } from '../content/policies';

export default function ReturnAndRefundPolicy() {
  return <PolicyPage policy={policies['return-and-refund-policy']} />;
}
