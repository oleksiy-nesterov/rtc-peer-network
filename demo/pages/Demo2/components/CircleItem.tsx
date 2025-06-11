import React, { HTMLAttributes, CSSProperties } from 'react';
import { BadgeButton, BadgeButtonProps } from '../../../components/BadgeButton';
import { cn } from '@/shadcn/lib/utils';

type CircleItemProps = ButtonsProps & {
  label?: string;
  size?: CSSProperties['width'];
  isLoading?: boolean;
  className?: HTMLAttributes<HTMLDivElement>['className'];
  children?: React.ReactNode;
};

export const CircleItem = ({
  label,
  buttons,
  buttonsRotation,
  buttonsDistance,
  size = '6em',
  isLoading,
  className,
  children,
}: CircleItemProps) => {
  return (
    <div
      className={cn(
        'relative box-border flex flex-col justify-center items-center aspect-square rounded-full',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <div
        className={cn(
          'absolute pointer-events-none w-full h-full rounded-full border-3 border-current animation-[spin_3s_linear_infinite]',
          isLoading ? 'border-dashed animate-[spin_5s_linear_infinite]' : undefined,
        )}
      />
      {children}
      {label && <span className="text-xs">{label}</span>}
      <Buttons
        buttons={buttons}
        buttonsRotation={buttonsRotation}
        buttonsDistance={buttonsDistance}
      />
    </div>
  );
};

type ButtonsProps = {
  buttons?: Array<
    { icon?: React.ReactNode } & Omit<
      BadgeButtonProps,
      'children' | 'rotateAngle' | 'className' | 'toolTipPosition'
    >
  >;
  buttonsRotation?: number;
  buttonsDistance?: number;
};

const Buttons = ({ buttons, buttonsRotation = -35, buttonsDistance = 30 }: ButtonsProps) =>
  buttons?.map((button, index) => {
    const rotate = buttonsRotation + index * buttonsDistance;
    const { icon, ...restProps } = button;
    return (
      <div
        key={index}
        className="absolute flex h-0 w-full items-center justify-end"
        style={{
          transform: `rotate(${rotate}deg)`,
        }}
      >
        <BadgeButton
          rotateAngle={-rotate}
          className="translate-x-[50%]"
          toolTipPosition="right"
          {...restProps}
        >
          {icon}
        </BadgeButton>
      </div>
    );
  });
