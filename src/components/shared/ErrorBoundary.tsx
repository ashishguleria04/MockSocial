"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export class ErrorBoundary extends Component<{ children?: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Uncaught error:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div role="alert" className="grid size-full place-content-center justify-items-center gap-4 bg-card p-6 text-center font-sans text-foreground">
        <p className="display text-2xl">This part stopped working</p>
        <p className="max-w-60 text-sm leading-relaxed text-muted-foreground">Your mockup is still saved in this browser.</p>
        <Button onClick={() => this.setState({ hasError: false })}>Try again</Button>
      </div>
    );
  }
}
