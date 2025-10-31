import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { Types } from "mongoose";





@ValidatorConstraint({ name: "check_matching_between_fields", async: false })
export class MongoDbIds implements ValidatorConstraintInterface {
    validate(ids: Types.ObjectId[], args: ValidationArguments) {
        for (const id of ids) {
            if (Types.ObjectId.isValid(id)) {
                return false
            }
        }
        return true
    }

    defaultMessage(validationArguments?: ValidationArguments): string {
        return "invalid mongoDb id"
    }
}
@ValidatorConstraint({ name: "check_matching_between_fields", async: false })
export class IsMatchedMethod<T = any> implements ValidatorConstraintInterface {
    validate(value: T, args: ValidationArguments) {
        console.log({ value, args });
        // return value === (args.object as any).password
        return value === (args.object as unknown as string)[args.constraints[0]]
    }

    defaultMessage(validationArguments?: ValidationArguments): string {
        return "not matched fields"
    }
}


export function IsMatched<T = any>(constraints: string[], validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints,
            validator: IsMatchedMethod<T>
        })
    }
}