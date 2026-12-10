import {
  FormControl,
  Input,
  FormErrorMessage,
  Text,
  HStack,
} from "@chakra-ui/react";

const ValidatedInput = ({
  values,
  errors,
  field,
  placeholder,
  type,
  inputProps = {},
  handleChange,
  opcional = false,
}) => (
  <FormControl isInvalid={errors[field]} isRequired={!opcional}>
    <HStack align="center">
      <Input
        type={type}
        placeholder={placeholder}
        value={values[field]}
        onChange={(e) => handleChange(field, e.target.value)}
        {...inputProps}
      />
      <Text
        color="red.500"
        fontWeight="bold"
        fontSize="lg"
        visibility={opcional ? "hidden" : "visible"}
      >
        *
      </Text>
    </HStack>
    <FormErrorMessage>{errors[field]}</FormErrorMessage>
  </FormControl>
);

export default ValidatedInput;
