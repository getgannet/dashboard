import Button from "@components/Button";
import HelpText from "@components/HelpText";
import InlineLink from "@components/InlineLink";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import { Modal, ModalContent, ModalFooter } from "@components/modal/Modal";
import { notify } from "@components/Notification";
import {
  SelectDropdown,
  SelectOption,
} from "@components/select/SelectDropdown";
import Steps from "@components/Steps";
import { GradientFadedBackground } from "@components/ui/GradientFadedBackground";
import { Mark } from "@components/ui/Mark";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { useApiCall } from "@utils/api";
import { cn, validator } from "@utils/helpers";
import {
  ExternalLinkIcon,
  FolderOpen,
  Globe,
  GlobeIcon,
  KeyRound,
  Link2,
  PencilLine,
  Repeat,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useSWRConfig } from "swr";
import s3Logo from "@/assets/integrations/s3.svg";
import { EventStream, EventType } from "@/interfaces/EventStream";
import { AmazonRegions } from "@/modules/integrations/event-streaming/amazon/AmazonRegions";
import {
  exampleAwsAccessKeyId,
  exampleAwsSecretAccessKey,
} from "@/modules/integrations/event-streaming/amazon/exampleCredentials";
import {
  fromApiEventTypes,
  toApiEventTypes,
} from "@/modules/integrations/event-streaming/eventTypes";
import { StreamFields } from "@/modules/integrations/event-streaming/EventTypesSelector";
import { IntegrationModalHeader } from "@/modules/integrations/IntegrationModalHeader";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

export default function S3Setup({
  open,
  onOpenChange,
  onSuccess,
}: Readonly<Props>) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} key={open ? 1 : 0}>
      <SetupContent
        onSuccess={() => {
          onOpenChange(false);
          onSuccess && onSuccess();
        }}
      />
    </Modal>
  );
}

type ModalProps = {
  onSuccess: () => void;
};

const CUSTOM_REGION_VALUE = "__custom__";
const AWS_REGION_RE = /^[a-z0-9-]+$/;

const isValidOptionalEndpoint = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  return validator.isValidUrl(trimmed);
};

export function SetupContent({ onSuccess }: Readonly<ModalProps>) {
  const { mutate } = useSWRConfig();

  const integrationRequest = useApiCall<EventStream>(
    "/integrations/event-streaming",
    true,
  );

  const s3Regions: SelectOption[] = [
    ...AmazonRegions.map((region) => ({
      label: region.name,
      value: region.code,
      icon: region.icon,
    })),
    {
      label: "Auto (Cloudflare R2 / S3-compatible)",
      value: "auto",
      icon: () => <Globe size={14} className={"text-nb-gray-300"} />,
    },
    {
      label: "Custom region...",
      value: CUSTOM_REGION_VALUE,
      icon: () => <Globe size={14} className={"text-nb-gray-300"} />,
    },
  ];

  const iamDashboardURL = "https://console.aws.amazon.com/iam/home";
  const iamDocsURL =
    "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users_create.html";
  const s3DashboardURL = "https://console.aws.amazon.com/s3/home";

  const [selectedRegion, setSelectedRegion] = useState(s3Regions[0].value);
  const [customRegion, setCustomRegion] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [prefix, setPrefix] = useState("");

  const changeRegion = (value: string) => {
    setSelectedRegion(value);
  };

  const [secretKey, setSecretKey] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const accessKeyPlaceholder = useMemo(() => exampleAwsAccessKeyId(), []);
  const secretKeyPlaceholder = useMemo(() => exampleAwsSecretAccessKey(), []);
  const [bucketName, setBucketName] = useState("");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("Amazon S3");
  const [eventTypes, setEventTypes] = useState<EventType[]>(
    fromApiEventTypes(),
  );

  const effectiveRegion =
    selectedRegion === CUSTOM_REGION_VALUE
      ? customRegion.trim()
      : selectedRegion;
  const customRegionError =
    selectedRegion === CUSTOM_REGION_VALUE &&
    customRegion.trim() !== "" &&
    !AWS_REGION_RE.test(customRegion.trim())
      ? "Region may only contain lowercase letters, digits, and hyphens"
      : undefined;
  const endpointError = !isValidOptionalEndpoint(endpoint)
    ? "Enter a valid http:// or https:// endpoint URL"
    : undefined;

  const secretKeyEntered = secretKey.length > 0 && secretKey != "";
  const accessKeyEntered = accessKey.length > 0 && accessKey != "";
  const bucketNameEntered = bucketName.trim().length > 0;
  const regionEntered =
    effectiveRegion.length > 0 && AWS_REGION_RE.test(effectiveRegion);
  const step1Valid = regionEntered && !endpointError;

  const dataEntered =
    secretKeyEntered && accessKeyEntered && bucketNameEntered && step1Valid;

  const connect = async () => {
    const trimmedEndpoint = endpoint.trim();
    const trimmedPrefix = prefix.trim().replace(/^\/+|\/+$/g, "");
    notify({
      title: "Amazon S3 Integration",
      description: `Amazon S3 was successfully connected to Gannet.`,
      promise: integrationRequest
        .post({
          platform: "s3",
          config: {
            access_key: accessKey,
            secret_key: secretKey,
            bucket_name: bucketName.trim(),
            region: effectiveRegion,
            ...(trimmedEndpoint ? { endpoint: trimmedEndpoint } : {}),
            ...(trimmedPrefix ? { prefix: trimmedPrefix } : {}),
          },
          enabled: true,
          event_types: toApiEventTypes(eventTypes),
          name: name.trim() || "Amazon S3",
        })
        .then(() => {
          mutate("/integrations/event-streaming");
          onSuccess();
        }),
      loadingMessage: "Setting up integration...",
    });
  };

  return (
    <ModalContent
      maxWidthClass={cn("relative", step === 1 ? "max-w-md" : "max-w-lg")}
      showClose={true}
      onEscapeKeyDown={(e) => step > 1 && e.preventDefault()}
      onInteractOutside={(e) => step > 1 && e.preventDefault()}
      onPointerDownOutside={(e) => step > 1 && e.preventDefault()}
    >
      <GradientFadedBackground />

      <IntegrationModalHeader
        image={s3Logo}
        title={"Connect Gannet with Amazon S3"}
        description={
          "Start streaming your Gannet audit & traffic events to Amazon S3. Follow the steps below to get started."
        }
      />

      {step == 1 && (
        <div className={"px-8 py-3 flex flex-col mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <GlobeIcon size={16} />
            Select your Amazon S3 region
          </p>
          <p className={"mb-3 mt-2"}>
            To identify which region you are on please check out the{" "}
            <InlineLink
              href={s3DashboardURL}
              target={"_blank"}
              variant={"default"}
              className={"inline"}
            >
              Amazon S3 Dashboard.
            </InlineLink>
          </p>
          <SelectDropdown
            value={selectedRegion}
            onChange={changeRegion}
            options={s3Regions}
            showValues={true}
          />
          {selectedRegion === CUSTOM_REGION_VALUE && (
            <div className={"mt-3"}>
              <Input
                type={"text"}
                className={"w-full"}
                customPrefix={
                  <div className={"flex items-center gap-2"}>
                    <Globe size={16} className={"text-nb-gray-300"} />
                  </div>
                }
                placeholder={"auto or eu-central-1"}
                value={customRegion}
                error={customRegionError}
                onChange={(e) => setCustomRegion(e.target.value)}
              />
            </div>
          )}

          <div className={"mt-5"}>
            <Label>Custom Endpoint URL (optional)</Label>
            <HelpText>
              Leave blank for AWS S3, or set an endpoint for S3-compatible
              storage such as MinIO or Cloudflare R2.
            </HelpText>
            <Input
              type={"text"}
              className={"w-full"}
              customPrefix={
                <div className={"flex items-center gap-2"}>
                  <Link2 size={16} className={"text-nb-gray-300"} />
                </div>
              }
              placeholder={"https://s3.example.com"}
              value={endpoint}
              error={endpointError}
              onChange={(e) => setEndpoint(e.target.value)}
            />
          </div>

          <StreamFields
            name={name}
            onNameChange={setName}
            eventTypes={eventTypes}
            onEventTypesChange={setEventTypes}
          />
          <div className={"mb-3"}></div>
        </div>
      )}
      {step == 2 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <KeyRound size={16} />
            Create your S3 Bucket
          </p>
          <Steps>
            <Steps.Step step={1}>
              <p>Navigate to the Amazon S3 Dashboard</p>
              <div className={"flex gap-4"}>
                <Link href={s3DashboardURL} passHref target={"_blank"}>
                  <Button variant={"primary"} size={"xs"}>
                    <ExternalLinkIcon size={14} />
                    Amazon S3 Dashboard
                  </Button>
                </Link>
              </div>
            </Steps.Step>
            <Steps.Step step={2}>
              <p className={"font-normal"}>
                Click <Mark>Create bucket</Mark> at the top right corner
              </p>
            </Steps.Step>
            <Steps.Step step={3}>
              <p className={"font-normal"}>
                Give it a descriptive name like{" "}
                <Mark copy>netbird-activity-events</Mark>
                and click <Mark>Create bucket</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={4} line={false}>
              <p className={"font-normal"}>Enter your S3 Bucket name</p>
              <div className={"mb-4 flex flex-col gap-3"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <PencilLine size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={"netbird-activity-events"}
                  value={bucketName}
                  onChange={(e) => setBucketName(e.target.value)}
                />
                <div>
                  <Label>Object Key Prefix (optional)</Label>
                  <HelpText>
                    Optional path prefix prepended to uploaded event objects.
                  </HelpText>
                  <Input
                    type={"text"}
                    className={"w-full"}
                    customPrefix={
                      <div className={"flex items-center gap-2"}>
                        <FolderOpen size={16} className={"text-nb-gray-300"} />
                      </div>
                    }
                    placeholder={"gannet/events"}
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                  />
                </div>
              </div>
            </Steps.Step>
          </Steps>
        </div>
      )}
      {step == 3 && (
        <div className={"px-8 py-3 flex flex-col gap-0 mt-4 z-0"}>
          <p className={"font-medium flex gap-3 items-center text-base"}>
            <KeyRound size={16} />
            Create IAM credential
          </p>
          <Steps>
            <Steps.Step step={1}>
              <p>Navigate to the Amazon IAM Dashboard</p>
              <div className={"flex gap-4"}>
                <Link href={iamDashboardURL} passHref target={"_blank"}>
                  <Button variant={"primary"} size={"xs"}>
                    <ExternalLinkIcon size={14} />
                    Amazon IAM Dashboard
                  </Button>
                </Link>
              </div>
            </Steps.Step>
            <Steps.Step step={2}>
              <p>
                Create an IAM User (for details see the{" "}
                <InlineLink href={iamDocsURL} target={"_blank"}>
                  Amazon Docs
                  <ExternalLinkIcon size={12} />
                </InlineLink>
                )
              </p>
            </Steps.Step>
            <Steps.Step step={3}>
              <p className={"font-normal"}>
                Create and assign a policy with <Mark>s3:PutObject</Mark> and{" "}
                <Mark>s3:PutObjectAcl</Mark> to the user and scope it to the
                created bucket
              </p>
            </Steps.Step>
            <Steps.Step step={4}>
              <p className={"font-normal"}>
                Select the user and go to the <Mark>Security Credentials</Mark>
                tab and select <Mark>Create access key</Mark>
              </p>
            </Steps.Step>
            <Steps.Step step={5}>
              <p className={"font-normal"}>Enter your Access-Key</p>
              <div className={"mb-4"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <KeyRound size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={accessKeyPlaceholder}
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                />
              </div>
            </Steps.Step>
            <Steps.Step step={6} line={false}>
              <p className={"font-normal"}>Enter your Secret-Key</p>
              <div className={"mb-4"}>
                <Input
                  type={"text"}
                  className={"w-full"}
                  customPrefix={
                    <div className={"flex items-center gap-2"}>
                      <KeyRound size={16} className={"text-nb-gray-300"} />
                    </div>
                  }
                  placeholder={secretKeyPlaceholder}
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                />
              </div>
            </Steps.Step>
          </Steps>
        </div>
      )}

      <ModalFooter className={"items-center gap-4"}>
        {step == 1 && (
          <Button
            variant={"primary"}
            className={"w-full"}
            disabled={!step1Valid}
            onClick={() => setStep(2)}
          >
            Continue
            <IconArrowRight size={16} />
          </Button>
        )}
        {step == 2 && (
          <>
            <Button
              variant={"secondary"}
              className={"w-full"}
              onClick={() => setStep(1)}
            >
              <IconArrowLeft size={16} />
              Back
            </Button>
            <Button
              variant={"primary"}
              className={"w-full"}
              disabled={!bucketNameEntered}
              onClick={() => setStep(3)}
            >
              Continue
              <IconArrowRight size={16} />
            </Button>
          </>
        )}
        {step == 3 && (
          <>
            <Button
              variant={"secondary"}
              className={"w-full"}
              onClick={() => setStep(2)}
            >
              <IconArrowLeft size={16} />
              Back
            </Button>
            <Button
              variant={"primary"}
              className={"w-full"}
              disabled={!dataEntered}
              onClick={connect}
            >
              <Repeat size={16} />
              Connect
            </Button>
          </>
        )}
      </ModalFooter>
    </ModalContent>
  );
}
