import React from 'react';
import PolicyPage from '../components/PolicyPage';
import { policies } from '../content/policies';

export default function TermsAndConditions() {
  return <PolicyPage policy={policies['terms-and-conditions']} />;
}
