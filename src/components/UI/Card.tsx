import React from "react";
import { View, ViewProps } from "react-native";
import { UIStyles } from "../../constants/UI";

type CardVariant = "default" | "flat";

interface CardProps extends ViewProps {
  variant?: CardVariant;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({
  variant = "default",
  children,
  style,
  ...props
}) => {
  const cardStyle =
    variant === "flat" ? UIStyles.card.containerFlat : UIStyles.card.container;

  return (
    <View style={[cardStyle, style]} {...props}>
      {children}
    </View>
  );
};

export default Card;
