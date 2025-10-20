"use client";

import React from "react";
import styles from "./EmptyPlaceholder.module.scss";
import Button from "@/components/Button/Button";

interface EmptyPlaceholderProps {
  title: string;
  description?: string;
  imageSrc?: string;
  buttonLabel?: string;
  onButtonClick?: () => void;
}

export default function EmptyPlaceholder({
  title,
  description,
  imageSrc = "/empty-cart.svg",
  buttonLabel,
  onButtonClick,
}: EmptyPlaceholderProps) {
  return (
    <div className={styles.emptyPlaceholder}>
      {imageSrc && <img src={imageSrc} alt={title} className={styles.image} />}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {buttonLabel && onButtonClick && (
        <Button
          label={buttonLabel}
          variant="primary"
          onClick={onButtonClick}
          customStyle={styles.button}
        />
      )}
    </div>
  );
}
