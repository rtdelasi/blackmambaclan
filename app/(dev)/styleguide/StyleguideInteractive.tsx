"use client";

import * as React from "react";
import { ShieldAlert, Sparkles, Trophy } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Reveal,
  Select,
  Skeleton,
  StatTile,
  Tag,
  Textarea,
  useToast,
} from "@/components/ui";
import { useReducedMotion } from "@/lib/utils/useReducedMotion";

export function StyleguideInteractive() {
  const { toast } = useToast();
  const prefersReduced = useReducedMotion();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [loadingDemo, setLoadingDemo] = React.useState(false);
  const [username, setUsername] = React.useState("MambaStriker");
  const [playstyle, setPlaystyle] = React.useState("quick_counter");
  const [agreed, setAgreed] = React.useState(true);

  function triggerLoading() {
    setLoadingDemo(true);
    setTimeout(() => {
      setLoadingDemo(false);
      toast({
        title: "Action completed",
        description: "Loading state finished and toast fired.",
        variant: "success",
      });
    }, 900);
  }

  return (
    <div className="space-y-14">
      {/* Buttons & Interactive States */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary Action</Button>
          <Button variant="primary" chamfer>
            Chamfer Primary
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button
            variant="primary"
            loading={loadingDemo}
            onClick={triggerLoading}
          >
            {loadingDemo ? "Submitting" : "Test Loading"}
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
          <Button href="/" variant="secondary">
            Link Button
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary">
            Small
          </Button>
          <Button size="md" variant="secondary">
            Medium (44px+)
          </Button>
          <Button size="lg" variant="primary">
            Large CTA
          </Button>
        </div>
      </div>

      {/* Cards, Badges, Tags & StatTiles */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Card interactive>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge>Default</Badge>
              <Tag>4-2-3-1</Tag>
            </div>
            <CardTitle className="mt-3">Standard Card</CardTitle>
            <CardDescription>
              1px hairline border with top-edge highlight and hover lift.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-silver">
            Used for roster entries, news previews, and tournament cards.
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="ghost">
              Inspect
            </Button>
          </CardFooter>
        </Card>

        <Card variant="elevated" angled>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline">Angled</Badge>
              <Tag active>Quick Counter</Tag>
            </div>
            <CardTitle className="mt-3">Chamfered Card</CardTitle>
            <CardDescription>
              Fang-inspired 45° corner cut on elevated surface.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-silver">
            Echoes the viper brow and fang geometry of the crest.
          </CardContent>
          <CardFooter>
            <Badge variant="success">Verified</Badge>
          </CardFooter>
        </Card>

        <Card variant="featured">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent">Featured Glow</Badge>
              <Trophy className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <CardTitle className="mt-3">Spotlight Card</CardTitle>
            <CardDescription>
              Halo glow reserved for hero and featured elements only.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-silver">
            Matches the outer ring luminescence from the clan logo.
          </CardContent>
          <CardFooter>
            <Badge variant="danger">Alert Example</Badge>
          </CardFooter>
        </Card>
      </div>

      {/* StatTiles & Avatars */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <StatTile label="Active Squad" value="24" hint="Division 1 & 2" />
          <StatTile
            label="Win Rate"
            value="78.4%"
            hint="142 matches"
            featured
          />
          <StatTile label="Trophies" value="11" />
          <StatTile label="Founded" value="2023" angled={false} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Avatar Frames & Fallbacks</CardTitle>
            <CardDescription>
              Concentric crest rings for circle & 4:5 portrait cards.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-5">
            <Avatar
              src="/brand/logo-header.png"
              alt="Black Mamba Clan crest"
              name="Black Mamba"
              size="lg"
              featured
            />
            <Avatar
              alt="Viper Nine monogram"
              name="Viper Nine"
              size="lg"
              shape="circle"
            />
            <Avatar
              src="/brand/mainlogo.png"
              alt="Portrait logo sample"
              name="Alpha Fang"
              shape="portrait"
              size="md"
              featured
            />
            <Avatar
              alt="Shadow Apex portrait fallback"
              name="Shadow Apex"
              shape="portrait"
              size="md"
            />
          </CardContent>
        </Card>
      </div>

      {/* Form Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Form Controls & Validation States</CardTitle>
          <CardDescription>
            Accessible labels, hints, required indicators, and error alerts.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Input
            label="Gaming Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            hint="2 to 40 characters shown on your public profile."
            required
          />
          <Input
            label="Invalid Field Example"
            defaultValue="x"
            error="Username must be at least 2 characters."
            required
          />
          <Select
            label="Preferred Playstyle"
            value={playstyle}
            onChange={(e) => setPlaystyle(e.target.value)}
            options={[
              { value: "possession", label: "Possession Game" },
              { value: "quick_counter", label: "Quick Counter" },
              { value: "long_ball_counter", label: "Long Ball Counter" },
              { value: "out_wide", label: "Out Wide" },
              { value: "long_ball", label: "Long Ball" },
            ]}
            hint="Matches PostgreSQL playstyle enum."
          />
          <Input
            label="Disabled Input"
            defaultValue="Read-only clan tag: BMC"
            disabled
          />
          <div className="md:col-span-2">
            <Textarea
              label="Competitive Experience"
              placeholder="Describe tournament runs, division peak, and squad availability..."
              hint="Maximum 1500 characters."
            />
          </div>
          <div className="md:col-span-2 space-y-3">
            <Checkbox
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              label="I consent to Black Mamba Clan leadership contacting me via WhatsApp regarding my trial."
              hint="Minimum 44px touch target."
            />
            <Checkbox
              label="Error state checkbox example"
              error="You must accept trial eligibility rules before submitting."
            />
          </div>
        </CardContent>
      </Card>

      {/* Modal, Toasts & Motion */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Modal & Toast System</CardTitle>
            <CardDescription>
              Press Tab inside modal to test focus trap; press ESC to close.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  title: "Roster updated",
                  description: "Changes synced and public cache revalidated.",
                  variant: "success",
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="danger"
              onClick={() =>
                toast({
                  title: "Rate limit reached",
                  description: "Maximum 3 applications per hour.",
                  variant: "danger",
                })
              }
            >
              Error Toast
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                toast({
                  title: "Draft saved",
                  description: "Announcement remains hidden from visitors.",
                })
              }
            >
              Info Toast
            </Button>
          </CardContent>
        </Card>

        <Reveal>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Motion & Reduced Motion</CardTitle>
                <Sparkles className="h-4 w-4 text-silver" aria-hidden="true" />
              </div>
              <CardDescription>
                Scroll reveal automatically turns instant when reduced motion is active.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-mono text-xs text-silver">
                prefers-reduced-motion:{" "}
                <span className="text-white">
                  {prefersReduced ? "REDUCED (animations disabled)" : "NO PREFERENCE"}
                </span>
              </p>
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>

      {/* Empty & Error States */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <EmptyState
          title="No Players Found"
          description="No squad members matched your current playstyle and search filters."
          action={
            <Button size="sm" variant="secondary">
              Clear Filters
            </Button>
          }
        />
        <ErrorState
          title="Connection Interrupted"
          description="Could not fetch tournament records. Please check your connection and retry."
          action={
            <Button size="sm" variant="danger">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Retry Request
            </Button>
          }
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal Focus Trap Demo"
        description="Tab cycles strictly inside this dialog. Pressing ESC closes and restores focus to the trigger button."
      >
        <div className="space-y-4">
          <Input label="Quick Search" placeholder="Type to test keyboard focus..." />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false);
                toast({
                  title: "Confirmed",
                  description: "Modal closed and focus restored.",
                  variant: "success",
                });
              }}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
