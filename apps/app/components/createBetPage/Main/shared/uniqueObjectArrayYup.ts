import * as Yup from "yup";

function uniqueObjectPropertyInArray(property: string, message: string) {
  return this.test("unique", "", function (array: any[]) {
    const errors: any[] = [];

    // Is the property's value unique
    array?.forEach((item, index) => {
      const propertyValue = item[property];

      if (propertyValue && array.filter((theItem) => theItem[property] === propertyValue).length > 1) {
        errors.push(
          this.createError({
            path: `${this.path}[${index}].${property}`,
            message,
          })
        );
      }
    });

    if (errors?.length > 0) {
      throw new Yup.ValidationError(errors);
    }

    return true;
  });
}

export default uniqueObjectPropertyInArray;
